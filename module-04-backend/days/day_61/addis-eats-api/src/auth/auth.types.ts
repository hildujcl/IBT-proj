import type { UserRole } from '../users/user.types';

export interface JwtPayload {
  sub: string;
  email: string;
  roles: UserRole[];
  restaurantId?: number;
  tokenType: 'access' | 'refresh';
  iat?: number;
  exp?: number;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  tokenType: 'Bearer';
}
