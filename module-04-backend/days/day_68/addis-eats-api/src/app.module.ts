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

@Module({
  imports: [
    EventEmitterModule.forRoot(),
    ScheduleModule.forRoot(),
    NotificationsQueueModule,
    LoggingModule,
    AuthModule,
    RestaurantsModule,
    OrderModule,
    DishesModule,
    SupportModule,
    NotificationsWorkerModule,
    DiagnosticsModule,
  ],

  controllers: [AppController],

  providers: [AppService],
})
export class AppModule {}
