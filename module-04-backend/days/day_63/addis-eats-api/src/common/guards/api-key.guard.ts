import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';

import type { Request } from 'express';

@Injectable()
export class ApiKeyGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();

    const apiKey = request.headers['x-api-key'];

    const expectedApiKey = process.env.API_KEY;

    if (!apiKey) {
      throw new UnauthorizedException('API key is required.');
    }

    if (
      !expectedApiKey ||
      typeof apiKey !== 'string' ||
      apiKey !== expectedApiKey
    ) {
      throw new ForbiddenException('Invalid API key.');
    }

    return true;
  }
}
