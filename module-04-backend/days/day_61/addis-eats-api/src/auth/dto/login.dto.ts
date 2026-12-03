import { BadRequestException } from '@nestjs/common';

export interface LoginDto { email: string; password: string; }

export function validateLoginDto(value: unknown): LoginDto {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new BadRequestException('Request body must be an object.');
  }
  const body = value as Record<string, unknown>;
  if (Object.keys(body).some((key) => !['email', 'password'].includes(key))) {
    throw new BadRequestException('Only email and password are allowed.');
  }
  if (typeof body.email !== 'string' || typeof body.password !== 'string' || !body.email.trim() || !body.password) {
    throw new BadRequestException('Email and password are required.');
  }
  return { email: body.email.trim().toLowerCase(), password: body.password };
}
