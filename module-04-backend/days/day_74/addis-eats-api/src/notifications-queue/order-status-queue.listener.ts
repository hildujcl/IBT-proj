import { Injectable, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { OnEvent } from '@nestjs/event-emitter';
import type { Queue } from 'bullmq';
import type { Order } from '../order/order.types';

export interface OrderCreatedEvent {
  order: Order;
  restaurantName: string;
  requestId?: string;
}

export interface OrderStatusChangedEvent {
  orderId: number;
  restaurantId: number;
  ownerId: string;
  status: Order['status'];
  order: Order;
  requestId?: string;
}

@Injectable()
export class OrderStatusQueueListener {
  private readonly logger = new Logger(OrderStatusQueueListener.name);

  constructor(
    @InjectQueue('notifications') private readonly queue: Queue,
  ) {}

  @OnEvent('order.created', { async: true })
  async enqueueOrderConfirmation(event: OrderCreatedEvent): Promise<void> {
    await this.queue.add(
      'order.confirmation',
      { order: event.order, restaurantName: event.restaurantName, requestId: event.requestId },
      {
        jobId: `order-confirmation-${event.order.id}`,
        attempts: 5,
        backoff: { type: 'exponential', delay: 1000 },
        removeOnComplete: true,
        removeOnFail: false,
      },
    );
    this.logger.log(
      { orderId: event.order.id, requestId: event.requestId },
      'Order confirmation queued',
    );
  }

  @OnEvent('order.status.changed', { async: true })
  async enqueueStatusChanged(event: OrderStatusChangedEvent): Promise<void> {
    await this.queue.add(
      'order.status.changed',
      {
        orderId: event.orderId,
        restaurantId: event.restaurantId,
        ownerId: event.ownerId,
        status: event.status,
        requestId: event.requestId,
      },
      {
        jobId: `order-status-${event.orderId}-${event.status}`,
        attempts: 5,
        backoff: { type: 'exponential', delay: 1000 },
        removeOnComplete: true,
        removeOnFail: false,
      },
    );

    this.logger.log(
      {
        orderId: event.orderId,
        status: event.status,
        requestId: event.requestId,
      },
      'Order status change queued',
    );
  }
}
