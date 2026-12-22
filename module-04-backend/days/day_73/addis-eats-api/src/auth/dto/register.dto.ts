import { BadRequestException } from '@nestjs/common';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterDto {
  @ApiProperty({ example: 'Abebe Kebede' })
  name!: string;

  @ApiProperty({ example: 'abebe@example.com' })
  email!: string;

  @ApiProperty({ example: 'StrongPassword123' })
  password!: string;
}

export function validateRegisterDto(body: unknown): RegisterDto {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    throw new BadRequestException('Request body must be an object.');
  }

  const data = body as Record<string, unknown>;
  const allowedFields = ['name', 'email', 'password'];

  const unexpectedFields = Object.keys(data).filter(
    (field) => !allowedFields.includes(field),
  );

  if (unexpectedFields.length > 0) {
    throw new BadRequestException(
      `Unexpected field(s): ${unexpectedFields.join(', ')}.`,
    );
  }

  if (typeof data.name !== 'string' || data.name.trim().length < 2) {
    throw new BadRequestException('Name must contain at least 2 characters.');
  }

  if (
    typeof data.email !== 'string' ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)
  ) {
    throw new BadRequestException('A valid email is required.');
  }

  if (typeof data.password !== 'string' || data.password.length < 8) {
    throw new BadRequestException(
      'Password must contain at least 8 characters.',
    );
  }

  const dto = new RegisterDto();

  dto.name = data.name.trim();
  dto.email = data.email.trim().toLowerCase();
  dto.password = data.password;

  return dto;
}
