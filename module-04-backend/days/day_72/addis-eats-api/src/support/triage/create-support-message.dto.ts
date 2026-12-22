import { BadRequestException } from '@nestjs/common';

export interface CreateSupportMessageDto {
  message: string;
  customerName?: string;
  phone?: string;
}

export function validateCreateSupportMessageDto(
  body: unknown,
): CreateSupportMessageDto {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    throw new BadRequestException('Request body must be an object.');
  }

  const data = body as Record<string, unknown>;
  const allowed = ['message', 'customerName', 'phone'];
  const unexpected = Object.keys(data).filter((key) => !allowed.includes(key));
  if (unexpected.length > 0) {
    throw new BadRequestException(`Unexpected field(s): ${unexpected.join(', ')}.`);
  }

  if (
    typeof data.message !== 'string' ||
    data.message.trim().length < 5 ||
    data.message.length > 2000
  ) {
    throw new BadRequestException('Message must be a string between 5 and 2000 characters.');
  }

  if (data.customerName !== undefined &&
      (typeof data.customerName !== 'string' || data.customerName.length > 100)) {
    throw new BadRequestException('Customer name must be a string of at most 100 characters.');
  }

  if (data.phone !== undefined &&
      (typeof data.phone !== 'string' || data.phone.length > 30)) {
    throw new BadRequestException('Phone must be a string of at most 30 characters.');
  }

  return {
    message: data.message,
    ...(typeof data.customerName === 'string' ? { customerName: data.customerName } : {}),
    ...(typeof data.phone === 'string' ? { phone: data.phone } : {}),
  };
}
