import { Module } from '@nestjs/common';
import { NotificationsModule } from '../notifications/notifications.module';
import { OrderModule } from '../order/order.module';
import { SupportModule } from '../support/support.module';
import { RestaurantsModule } from '../restaurants/restaurants.module';
import { NotificationsProcessor } from './notifications.processor';
import { NotificationsScheduler } from './notifications.scheduler';
import { OrderStatusQueueListener } from './order-status-queue.listener';
@Module({imports:[NotificationsModule,OrderModule,SupportModule,RestaurantsModule],providers:[NotificationsProcessor,NotificationsScheduler,OrderStatusQueueListener]})
export class NotificationsWorkerModule {}
