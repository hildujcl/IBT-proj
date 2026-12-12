import { BadRequestException } from '@nestjs/common';
import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
  @ApiProperty({ example: 'abebe@example.com' })
  email!: string;

  @ApiProperty({ example: 'StrongPassword123' })
  password!: string;
}

export function validateLoginDto(body: unknown): LoginDto {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    throw new BadRequestException('Request body must be an object.');
  }

  const data = body as Record<string, unknown>;
  const allowedFields = ['email', 'password'];

  const unexpectedFields = Object.keys(data).filter(
    (field) => !allowedFields.includes(field),
  );

  if (unexpectedFields.length > 0) {
    throw new BadRequestException(
      `Unexpected field(s): ${unexpectedFields.join(', ')}.`,
    );
  }

  if (
    typeof data.email !== 'string' ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)
  ) {
    throw new BadRequestException('A valid email is required.');
  }

  if (typeof data.password !== 'string' || data.password.length === 0) {
    throw new BadRequestException('Password is required.');
  }

  const dto = new LoginDto();

  dto.email = data.email.trim().toLowerCase();
  dto.password = data.password;

  return dto;
}
