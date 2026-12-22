import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';

import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';

import type { AuthTokenPayload, AuthUser } from '../auth.types';

type AuthenticatedRequest = Request & {
  user?: AuthUser;
};

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();

    const authorization = request.headers.authorization;

    if (!authorization || !authorization.startsWith('Bearer ')) {
      throw new UnauthorizedException(
        'A valid Bearer access token is required.',
      );
    }

    const token = authorization.slice('Bearer '.length).trim();

    if (!token) {
      throw new UnauthorizedException('Access token is missing.');
    }

    try {
      const payload =
        await this.jwtService.verifyAsync<AuthTokenPayload>(token);

      if (payload.tokenType !== 'access') {
        throw new UnauthorizedException('An access token is required.');
      }

      request.user = {
        id: payload.sub,
        name: payload.name,
        email: payload.email,
        role: payload.role,
        ...(payload.restaurantId === undefined ? {} : { restaurantId: payload.restaurantId }),
      };

      return true;
    } catch {
      throw new UnauthorizedException('Invalid or expired access token.');
    }
  }
}
