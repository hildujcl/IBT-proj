import { Module } from '@nestjs/common';
import { EventEmitterModule } from '@nestjs/event-emitter';

import { AppController } from './app.controller';
import { AppService } from './app.service';

import { RestaurantsModule } from './restaurants/restaurants.module';
import { OrderModule } from './order/order.module';
import { DishesModule } from './dishes/dishes.module';
import { LoggingModule } from './common/logging/logging.module';
import { AuthModule } from './auth/auth.module';
import { SupportModule } from './support/support.module';
import { ScheduleModule } from '@nestjs/schedule';
import { NotificationsQueueModule } from './notifications-queue/notifications-queue.module';
import { NotificationsWorkerModule } from './notifications-queue/notifications-worker.module';
import { DiagnosticsModule } from './diagnostics/diagnostics.module';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { SecurityProbeModule } from './security-probe/security-probe.module';

@Module({
  imports: [
    EventEmitterModule.forRoot(),
    ScheduleModule.forRoot(),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 300 }]),
    NotificationsQueueModule,
    LoggingModule,
    AuthModule,
    RestaurantsModule,
    OrderModule,
    DishesModule,
    SupportModule,
    NotificationsWorkerModule,
    DiagnosticsModule,
    SecurityProbeModule,
  ],

  controllers: [AppController],

  providers: [AppService, { provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
