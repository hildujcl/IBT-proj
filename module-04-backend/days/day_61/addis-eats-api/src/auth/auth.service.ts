import {
  ConflictException,
  Injectable,
  UnauthorizedException,
  Inject,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { JwtSignOptions } from '@nestjs/jwt';
import argon2 from 'argon2';
import { randomUUID } from 'node:crypto';
import { USER_REPOSITORY } from '../users/user.repository';
import type { UserRepository } from '../users/user.repository';
import { toAuthenticatedUser } from '../users/user.types';
import type { AuthenticatedUser, User } from '../users/user.types';
import type { AuthTokens, JwtPayload } from './auth.types';
import type { RegisterDto } from './dto/register.dto';

function requiredSecret(name: 'JWT_ACCESS_SECRET' | 'JWT_REFRESH_SECRET'): string {
  const value = process.env[name];
  if (!value || value.length < 32) throw new Error(`${name} must be configured with at least 32 characters.`);
  return value;
}

@Injectable()
export class AuthService {
  constructor(
    @Inject(USER_REPOSITORY) private readonly users: UserRepository,
    private readonly jwt: JwtService,
  ) {}

  async register(dto: RegisterDto): Promise<AuthenticatedUser> {
    const passwordHash = await argon2.hash(dto.password);
    if (this.users.byEmail(dto.email)) throw new ConflictException('An account with this email already exists.');
    const user: User = {
      id: randomUUID(),
      email: dto.email,
      passwordHash,
      roles: ['customer'],
      refreshHash: null,
    };
    this.users.create(user);
    return toAuthenticatedUser(user);
  }

  async login(email: string, password: string): Promise<AuthTokens> {
    const user = this.users.byEmail(email);
    const valid = user ? await argon2.verify(user.passwordHash, password).catch(() => false) : false;
    if (!user || !valid) throw new UnauthorizedException('Invalid email or password.');
    return this.issueTokens(user);
  }

  async refresh(refreshToken: string): Promise<AuthTokens> {
    let payload: JwtPayload;
    try {
      payload = await this.jwt.verifyAsync<JwtPayload>(refreshToken, {
        secret: requiredSecret('JWT_REFRESH_SECRET'),
        algorithms: ['HS256'],
      });
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token.');
    }

    if (payload.tokenType !== 'refresh' || typeof payload.sub !== 'string') {
      throw new UnauthorizedException('Invalid or expired refresh token.');
    }

    const user = this.users.byId(payload.sub);
    if (!user?.refreshHash) throw new UnauthorizedException('Invalid or expired refresh token.');
    const matches = await argon2.verify(user.refreshHash, refreshToken).catch(() => false);
    if (!matches) throw new UnauthorizedException('Invalid or expired refresh token.');

    return this.issueTokens(user, user.refreshHash);
  }

  private async issueTokens(user: User, expectedRefreshHash?: string): Promise<AuthTokens> {
    const common = {
      sub: user.id,
      email: user.email,
      roles: user.roles,
      ...(user.restaurantId === undefined ? {} : { restaurantId: user.restaurantId }),
    };
    const accessPayload: JwtPayload = { ...common, tokenType: 'access' };
    const refreshPayload: JwtPayload = { ...common, tokenType: 'refresh' };
    const [accessToken, refreshToken] = await Promise.all([
      this.jwt.signAsync(accessPayload, {
        secret: requiredSecret('JWT_ACCESS_SECRET'),
        algorithm: 'HS256',
        expiresIn: (process.env.JWT_ACCESS_TTL ?? '15m') as JwtSignOptions['expiresIn'],
      }),
      this.jwt.signAsync(refreshPayload, {
        secret: requiredSecret('JWT_REFRESH_SECRET'),
        algorithm: 'HS256',
        expiresIn: (process.env.JWT_REFRESH_TTL ?? '7d') as JwtSignOptions['expiresIn'],
      }),
    ]);
    const refreshHash = await argon2.hash(refreshToken);
    if (expectedRefreshHash !== undefined) {
      const replaced = this.users.replaceRefreshHash(user.id, expectedRefreshHash, refreshHash);
      if (!replaced) throw new UnauthorizedException('Invalid or expired refresh token.');
    } else {
      this.users.updateRefreshHash(user.id, refreshHash);
    }
    return { accessToken, refreshToken, tokenType: 'Bearer' };
  }
}
