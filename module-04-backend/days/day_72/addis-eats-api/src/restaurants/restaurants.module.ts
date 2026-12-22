import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { ImagesModule } from '../images/images.module';

import { RestaurantsController } from './restaurants.controller';
import { RestaurantsService } from './restaurants.service';

import {
  RESTAURANT_REPOSITORY,
  InMemoryRestaurantRepository,
} from './restaurants.repository';

import { seedRestaurants } from './resturants.seed';

@Module({
  imports: [AuthModule, ImagesModule],
  controllers: [RestaurantsController],

  providers: [
    {
      provide: RESTAURANT_REPOSITORY,
      useFactory: () => {
        return new InMemoryRestaurantRepository(seedRestaurants);
      },
    },

    {
      provide: RestaurantsService,
      useFactory: (repository: InMemoryRestaurantRepository) => {
        return new RestaurantsService(repository);
      },
      inject: [RESTAURANT_REPOSITORY],
    },
  ],

  exports: [RESTAURANT_REPOSITORY, RestaurantsService],
})
export class RestaurantsModule {}
