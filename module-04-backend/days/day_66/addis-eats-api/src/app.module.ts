import { Module } from '@nestjs/common';
import { EventEmitterModule } from '@nestjs/event-emitter';

import { AppController } from './app.controller';
import { AppService } from './app.service';

import { RestaurantsModule } from './restaurants/restaurants.module';
import { OrderModule } from './order/order.module';
import { DishesModule } from './dishes/dishes.module';
import { LoggingModule } from './common/logging/logging.module';
import { AuthModule } from './auth/auth.module';

@Module({
  imports: [
    EventEmitterModule.forRoot(),
    LoggingModule,
    AuthModule,
    RestaurantsModule,
    OrderModule,
    DishesModule,
  ],

  controllers: [AppController],

  providers: [AppService],
})
export class AppModule {}
