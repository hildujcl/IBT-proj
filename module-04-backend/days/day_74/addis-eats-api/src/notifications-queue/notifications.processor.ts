import { Logger } from '@nestjs/common';
import { OnWorkerEvent, Processor, WorkerHost } from '@nestjs/bullmq';
import type { Job } from 'bullmq';
import Redis from 'ioredis';
import { Inject } from '@nestjs/common';
import { NotificationsService } from '../notifications/notifications.service';
import type { Order } from '../order/order.types';
import { OrderService } from '../order/order.service';
import { RestaurantsService } from '../restaurants/restaurants.service';
import { TriageService } from '../support/triage/triage.service';
import { REDIS_CLIENT } from './notifications-queue.module';
import { InjectQueue } from '@nestjs/bullmq';
import type { Queue } from 'bullmq';

type ConfirmationData = { order: Order; restaurantName: string; requestId?: string };
type TriageData = { id: number; message: string };
@Processor('notifications')
export class NotificationsProcessor extends WorkerHost {
  private readonly logger = new Logger(NotificationsProcessor.name);
  constructor(
    private readonly notifications: NotificationsService,
    private readonly orders: OrderService,
    private readonly restaurants: RestaurantsService,
    private readonly triage: TriageService,
    @Inject(REDIS_CLIENT) private readonly redis: Redis,
    @InjectQueue('notifications') private readonly queue: Queue,
  ) { super(); }

  async process(job: Job): Promise<unknown> {
    switch (job.name) {
      case 'order.confirmation': {
        const data = job.data as ConfirmationData;
        const key = `notification:sent:order-confirmed:${data.order.id}`;
        if (await this.redis.get(key) === '1') return { skipped: 'already-sent' };
        const lock = `${key}:lock`;
        const acquired = await this.redis.set(lock, String(job.id), 'EX', 300, 'NX');
        if (acquired !== 'OK') throw new Error('Notification idempotency lock is busy; retrying.');
        try {
          if (await this.redis.get(key) === '1') return { skipped: 'already-sent' };
          await this.notifications.orderPlaced(data.order, data.restaurantName);
          await this.redis.set(key, '1');
          this.logger.log({ orderId: data.order.id, requestId: data.requestId, jobId: job.id }, 'Order confirmation job processed');
          return { sent: true, orderId: data.order.id };
        } finally { await this.redis.del(lock); }
      }
      case 'order.status.changed': {
        const data = job.data as {
          orderId: number;
          restaurantId: number;
          ownerId: string;
          status: string;
          requestId?: string;
        };
        this.logger.log(
          {
            orderId: data.orderId,
            restaurantId: data.restaurantId,
            status: data.status,
            requestId: data.requestId,
            jobId: job.id,
          },
          'Order status change job processed',
        );
        return { processed: true, orderId: data.orderId, status: data.status };
      }
      case 'support.triage': {
        const data = job.data as TriageData;
        await this.triage.classifyInBackground(data.id, data.message);
        return { triaged: true, supportMessageId: data.id };
      }
      case 'sweep-orphans': {
        // Enqueue candidate confirmations only. This scheduler/worker does not send mail inline.
        for (const order of this.orders.all()) {
          if (await this.redis.get(`notification:sent:order-confirmed:${order.id}`) !== '1') {
            const restaurant = this.restaurants.findOne(order.restaurantId);
            await this.queue.add('order.confirmation', { order, restaurantName: restaurant?.name ?? `Restaurant ${order.restaurantId}` }, {
              jobId: `order-confirmation-${order.id}`, attempts: 5,
              backoff: { type: 'exponential', delay: 1000 }, removeOnComplete: true, removeOnFail: false,
            });
          }
        }
        return { enqueued: true };
      }
      default: throw new Error(`Unsupported notification job: ${job.name}`);
    }
  }

  @OnWorkerEvent('completed')
  onCompleted(job: Job): void { this.logger.log({ jobId:job.id, jobName:job.name, attemptsMade:job.attemptsMade },'Queue job completed'); }
  @OnWorkerEvent('failed')
  onFailed(job: Job | undefined, error: Error): void { this.logger.error({ jobId:job?.id, jobName:job?.name, attemptsMade:job?.attemptsMade, errorName:error.name },'Queue job failed'); }
}
