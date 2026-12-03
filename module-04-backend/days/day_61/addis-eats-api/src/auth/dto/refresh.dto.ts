import { BadRequestException } from '@nestjs/common';

export interface RefreshDto { refreshToken: string; }

export function validateRefreshDto(value: unknown): RefreshDto {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new BadRequestException('Request body must be an object.');
  }
  const body = value as Record<string, unknown>;
  if (Object.keys(body).some((key) => key !== 'refreshToken')) {
    throw new BadRequestException('Only refreshToken is allowed.');
  }
  if (typeof body.refreshToken !== 'string' || body.refreshToken.length < 20) {
    throw new BadRequestException('A valid refreshToken is required.');
  }
  return { refreshToken: body.refreshToken };
}
