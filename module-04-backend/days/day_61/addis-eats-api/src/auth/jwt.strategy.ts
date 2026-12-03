import { Injectable, UnauthorizedException, Inject } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { USER_REPOSITORY } from '../users/user.repository';
import type { UserRepository } from '../users/user.repository';
import { toAuthenticatedUser } from '../users/user.types';
import type { AuthenticatedUser } from '../users/user.types';
import type { JwtPayload } from './auth.types';

function accessSecret(): string {
  const secret = process.env.JWT_ACCESS_SECRET;
  if (!secret || secret.length < 32) throw new Error('JWT_ACCESS_SECRET must be configured with at least 32 characters.');
  return secret;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(@Inject(USER_REPOSITORY) private readonly users: UserRepository) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: accessSecret(),
      algorithms: ['HS256'],
    });
  }

  validate(payload: JwtPayload): AuthenticatedUser {
    if (payload.tokenType !== 'access' || typeof payload.sub !== 'string' || !Array.isArray(payload.roles)) {
      throw new UnauthorizedException('Invalid access token.');
    }
    const user = this.users.byId(payload.sub);
    if (!user) throw new UnauthorizedException('Invalid access token.');
    return toAuthenticatedUser(user);
  }
}
