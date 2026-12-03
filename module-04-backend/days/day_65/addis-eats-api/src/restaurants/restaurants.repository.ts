import type { Restaurant } from './restuarants.types';

export const RESTAURANT_REPOSITORY = 'RESTAURANT_REPOSITORY';

export interface RestaurantRepository {
  byId(id: number): Restaurant | undefined;
  all(): Restaurant[];
  create(restaurant: Restaurant): Restaurant;
  updateImages(
    id: number,
    imageKey: string,
    thumbnailKey: string,
  ): Restaurant | undefined;
  remove(id: number): boolean;
}

export class InMemoryRestaurantRepository implements RestaurantRepository {
  private readonly restaurants: Map<number, Restaurant>;

  constructor(initialRestaurants: Restaurant[] = []) {
    this.restaurants = new Map<number, Restaurant>();

    for (const restaurant of initialRestaurants) {
      this.restaurants.set(restaurant.id, restaurant);
    }
  }

  byId(id: number): Restaurant | undefined {
    return this.restaurants.get(id);
  }

  all(): Restaurant[] {
    return Array.from(this.restaurants.values());
  }

  create(restaurant: Restaurant): Restaurant {
    this.restaurants.set(restaurant.id, restaurant);
    return restaurant;
  }

  updateImages(
    id: number,
    imageKey: string,
    thumbnailKey: string,
  ): Restaurant | undefined {
    const record = this.restaurants.get(id);
    if (!record) return undefined;
    record.imageKey = imageKey;
    record.thumbnailKey = thumbnailKey;
    return record;
  }

  remove(id: number): boolean {
    return this.restaurants.delete(id);
  }
}
