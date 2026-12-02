import { BadRequestException } from '@nestjs/common';
import { ApiProperty } from '@nestjs/swagger';

export class RefreshTokenDto {
  @ApiProperty({ description: 'The refresh JWT returned by login.' })
  refreshToken!: string;
}

export function validateRefreshTokenDto(body: unknown): RefreshTokenDto {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    throw new BadRequestException('Request body must be an object.');
  }

  const data = body as Record<string, unknown>;

  const unexpectedFields = Object.keys(data).filter(
    (field) => field !== 'refreshToken',
  );

  if (unexpectedFields.length > 0) {
    throw new BadRequestException(
      `Unexpected field(s): ${unexpectedFields.join(', ')}.`,
    );
  }

  if (
    typeof data.refreshToken !== 'string' ||
    data.refreshToken.trim().length === 0
  ) {
    throw new BadRequestException('Refresh token is required.');
  }

  const dto = new RefreshTokenDto();
  dto.refreshToken = data.refreshToken.trim();

  return dto;
}
