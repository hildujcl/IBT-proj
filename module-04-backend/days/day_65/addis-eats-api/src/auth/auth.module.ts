import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';

import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { UsersRepository } from './users.repository';

import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { RolesGuard } from './guards/roles.guard';

@Module({
  imports: [
    JwtModule.register({
      secret:
        process.env.JWT_SECRET ??
        'development-only-secret-change-this-before-deployment',
    }),
  ],

  controllers: [AuthController],

  providers: [AuthService, UsersRepository, JwtAuthGuard, RolesGuard],

  exports: [AuthService, UsersRepository, JwtAuthGuard, RolesGuard, JwtModule],
})
export class AuthModule {}
