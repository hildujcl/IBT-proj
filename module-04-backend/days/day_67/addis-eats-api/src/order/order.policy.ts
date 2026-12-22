import { Injectable } from '@nestjs/common';
import type { AuthUser } from '../auth/auth.types';
import type { Order } from './order.types';

@Injectable()
export class OrderPolicy {
  can(user: AuthUser, order: Order | undefined): boolean {
    if (!order) return false;

    if (user.role === 'ADMIN' || user.role === 'STAFF') return true;

    if (user.role === 'RESTAURANT') {
      return user.restaurantId !== undefined &&
        user.restaurantId === order.restaurantId;
    }

    return user.role === 'CUSTOMER' && order.owner.id === user.id;
  }
}
