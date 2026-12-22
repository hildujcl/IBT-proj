import {
  ConflictException,
  Injectable,
  OnModuleInit,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { compare, hash } from 'bcryptjs';

import { UsersRepository } from './users.repository';
import type {
  AuthTokenPayload,
  AuthTokens,
  AuthUser,
  StoredUser,
} from './auth.types';
import type { RegisterDto } from './dto/register.dto';
import type { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService implements OnModuleInit {
  async onModuleInit(): Promise<void> {
    const email = process.env.STAFF_EMAIL?.trim().toLowerCase();
    const password = process.env.STAFF_PASSWORD;
    if (!email || !password || this.usersRepository.findByEmail(email)) return;
    const passwordHash = await hash(password, 12);
    this.usersRepository.create({ name: process.env.STAFF_NAME ?? 'Seeded Staff', email, passwordHash, role: 'STAFF' });
  }
  // Stores the latest refresh token for each user.
  // This is suitable for this in-memory coursework project.
  private readonly activeRefreshTokens = new Map<string, string>();

  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const existingUser = this.usersRepository.findByEmail(dto.email);

    if (existingUser) {
      throw new ConflictException('Email is already registered.');
    }

    const passwordHash = await hash(dto.password, 12);

    const user = this.usersRepository.create({
      name: dto.name,
      email: dto.email,
      passwordHash,
      role: 'CUSTOMER',
    });

    const tokens = await this.createTokens(user);

    return {
      message: 'Registration successful.',
      user: this.toAuthUser(user),
      ...tokens,
    };
  }

  async login(dto: LoginDto) {
    const user = this.usersRepository.findByEmail(dto.email);

    if (!user) {
      throw new UnauthorizedException('Invalid email or password.');
    }

    const passwordMatches = await compare(dto.password, user.passwordHash);

    if (!passwordMatches) {
      throw new UnauthorizedException('Invalid email or password.');
    }

    const tokens = await this.createTokens(user);

    return {
      message: 'Login successful.',
      user: this.toAuthUser(user),
      ...tokens,
    };
  }

  async refresh(refreshToken: string) {
    let payload: AuthTokenPayload;

    try {
      payload =
        await this.jwtService.verifyAsync<AuthTokenPayload>(refreshToken);
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token.');
    }

    if (payload.tokenType !== 'refresh') {
      throw new UnauthorizedException('A refresh token is required.');
    }

    const activeToken = this.activeRefreshTokens.get(payload.sub);

    if (!activeToken || activeToken !== refreshToken) {
      throw new UnauthorizedException('Refresh token is no longer active.');
    }

    const user = this.usersRepository.findById(payload.sub);

    if (!user) {
      throw new UnauthorizedException('User no longer exists.');
    }

    // Creating a new pair replaces the previous active refresh token.
    const tokens = await this.createTokens(user);

    return {
      message: 'Token refreshed successfully.',
      ...tokens,
    };
  }

  private async createTokens(user: StoredUser): Promise<AuthTokens> {
    const basePayload = {
      sub: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      ...(user.restaurantId === undefined ? {} : { restaurantId: user.restaurantId }),
    };

    const accessPayload: AuthTokenPayload = {
      ...basePayload,
      tokenType: 'access',
    };

    const refreshPayload: AuthTokenPayload = {
      ...basePayload,
      tokenType: 'refresh',
    };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(accessPayload, {
        expiresIn: 900,
      }),
      this.jwtService.signAsync(refreshPayload, {
        expiresIn: 604800,
      }),
    ]);

    this.activeRefreshTokens.set(user.id, refreshToken);

    return {
      accessToken,
      refreshToken,
      tokenType: 'Bearer',
    };
  }

  private toAuthUser(user: StoredUser): AuthUser {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      ...(user.restaurantId === undefined ? {} : { restaurantId: user.restaurantId }),
    };
  }
}
