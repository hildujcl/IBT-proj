import type { Restaurant } from './restuarants.types';
import type { RestaurantRepository } from './restaurants.repository';
import type { CreateRestaurantDto } from './dto/create-restaurant.dto';
import { paginate } from '../common/pagination/page';
import type { Page, PaginationQuery } from '../common/pagination/page';

export class RestaurantsService {
  constructor(private readonly restaurantRepository: RestaurantRepository) {}

  findAll(query: PaginationQuery): Page<Restaurant> {
    return paginate(this.restaurantRepository.all(), query);
  }

  findOpen(query: PaginationQuery): Page<Restaurant> {
    const openRestaurants = this.restaurantRepository
      .all()
      .filter((restaurant) => restaurant.isActive);
    return paginate(openRestaurants, query);
  }

  findOne(id: number): Restaurant | undefined {
    return this.restaurantRepository.byId(id);
  }

  create(dto: CreateRestaurantDto): Restaurant {
    const restaurants = this.restaurantRepository.all();

    const nextId =
      restaurants.reduce(
        (highestId, restaurant) => Math.max(highestId, restaurant.id),
        0,
      ) + 1;

    const restaurant: Restaurant = {
      id: nextId,
      name: dto.name,
      address: dto.address,
      ...(dto.phone ? { phone: dto.phone } : {}),
      isActive: true,
    };

    return this.restaurantRepository.create(restaurant);
  }

  updateImages(
    id: number,
    imageKey: string,
    thumbnailKey: string,
  ): Restaurant | undefined {
    return this.restaurantRepository.updateImages(id, imageKey, thumbnailKey);
  }

  remove(id: number): void {
    this.restaurantRepository.remove(id);
  }
}
