import { Module } from '@nestjs/common';

import { OrderController } from './order.controller';
import { OrderService } from './order.service';
import { OrdersGateway } from './orders.gateway';
import { OrderPolicy } from './order.policy';

import { ORDER_REPOSITORY, InMemoryOrderRepository } from './order.repository';

import { seedOrders } from './seed-orders';

import { RestaurantsModule } from '../restaurants/restaurants.module';
import { DishesModule } from '../dishes/dishes.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [RestaurantsModule, DishesModule, NotificationsModule, AuthModule],

  controllers: [OrderController],

  providers: [
    OrderService,
    OrderPolicy,
    OrdersGateway,
    {
      provide: ORDER_REPOSITORY,
      useFactory: () => new InMemoryOrderRepository(seedOrders),
    },
  ],
  exports: [OrderService, ORDER_REPOSITORY],
})
export class OrderModule {}
