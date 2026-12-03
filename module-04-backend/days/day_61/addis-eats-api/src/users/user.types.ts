export type UserRole = 'admin' | 'restaurant_owner' | 'staff' | 'customer';

export interface User {
  readonly id: string;
  email: string;
  passwordHash: string;
  roles: UserRole[];
  restaurantId?: number;
  refreshHash: string | null;
}

export interface AuthenticatedUser {
  id: string;
  email: string;
  roles: UserRole[];
  restaurantId?: number;
}

export function toAuthenticatedUser(user: User): AuthenticatedUser {
  return {
    id: user.id,
    email: user.email,
    roles: [...user.roles],
    ...(user.restaurantId === undefined ? {} : { restaurantId: user.restaurantId }),
  };
}
