export type UserRole = 'CUSTOMER' | 'STAFF' | 'ADMIN' | 'RESTAURANT';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  restaurantId?: number;
}

export interface StoredUser extends AuthUser {
  passwordHash: string;
}

export interface AuthTokenPayload {
  sub: string;
  name: string;
  email: string;
  role: UserRole;
  restaurantId?: number;
  tokenType: 'access' | 'refresh';
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  tokenType: 'Bearer';
}
