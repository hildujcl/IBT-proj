import { Global, Inject, Module, OnModuleDestroy } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import Redis from 'ioredis';
export const REDIS_CLIENT = Symbol('REDIS_CLIENT');
const redisConnection = {
  host: process.env.REDIS_HOST ?? '127.0.0.1',
  port: Number(process.env.REDIS_PORT ?? 6379),
  ...(process.env.REDIS_PASSWORD ? { password: process.env.REDIS_PASSWORD } : {}),
};
@Global()
@Module({
  imports: [
    BullModule.forRoot({ connection: { ...redisConnection, maxRetriesPerRequest: null } }),
    BullModule.registerQueue({ name: 'notifications' }),
  ],
  providers: [{ provide: REDIS_CLIENT, useFactory: () => new Redis({ ...redisConnection, maxRetriesPerRequest: null }) }],
  exports: [BullModule, REDIS_CLIENT],
})
export class NotificationsQueueModule implements OnModuleDestroy {
  constructor(@Inject(REDIS_CLIENT) private readonly redis: Redis) {}
  async onModuleDestroy(): Promise<void> { await this.redis.quit(); }
}
