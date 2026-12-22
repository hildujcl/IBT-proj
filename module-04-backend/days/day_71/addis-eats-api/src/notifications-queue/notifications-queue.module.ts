import { Global, Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import Redis from 'ioredis';
import { appConfig } from '../config/configuration';

export const REDIS_CLIENT = Symbol('REDIS_CLIENT');

const redisConnection = {
  host: appConfig.redisHost,
  port: appConfig.redisPort,
  ...(appConfig.redisPassword ? { password: appConfig.redisPassword } : {}),
};

@Global()
@Module({
  imports: [
    BullModule.forRoot({ connection: { ...redisConnection, maxRetriesPerRequest: null } }),
    BullModule.registerQueue({ name: 'notifications' }),
  ],
  providers: [
    {
      provide: REDIS_CLIENT,
      useFactory: () => new Redis({ ...redisConnection, maxRetriesPerRequest: null }),
    },
  ],
  exports: [BullModule, REDIS_CLIENT],
})
export class NotificationsQueueModule {}
