import { BadRequestException } from '@nestjs/common';

export interface RegisterDto { email: string; password: string; }

export function validateRegisterDto(value: unknown): RegisterDto {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new BadRequestException('Request body must be an object.');
  }
  const body = value as Record<string, unknown>;
  if (Object.keys(body).some((key) => !['email', 'password'].includes(key))) {
    throw new BadRequestException('Only email and password are allowed.');
  }
  if (typeof body.email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim())) {
    throw new BadRequestException('A valid email is required.');
  }
  if (typeof body.password !== 'string' || body.password.length < 12 || body.password.length > 128) {
    throw new BadRequestException('Password must contain between 12 and 128 characters.');
  }
  return { email: body.email.trim().toLowerCase(), password: body.password };
}
