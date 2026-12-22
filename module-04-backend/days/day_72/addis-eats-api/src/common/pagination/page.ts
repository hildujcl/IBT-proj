import { BadRequestException } from '@nestjs/common';

export interface Page<T> {
  data: T[];
  total: number;
  limit: number;
  offset: number;
}

export interface PaginationQuery {
  limit: number;
  offset: number;
}

export function validatePaginationQuery(
  query: Record<string, unknown>,
): PaginationQuery {
  const parseInteger = (value: unknown, field: string, fallback: number): number => {
    if (value === undefined) return fallback;
    if (typeof value !== 'string' && typeof value !== 'number') {
      throw new BadRequestException(`${field} must be an integer.`);
    }
    const parsed = Number(value);
    if (!Number.isInteger(parsed)) {
      throw new BadRequestException(`${field} must be an integer.`);
    }
    return parsed;
  };

  const limit = parseInteger(query.limit, 'limit', 20);
  const offset = parseInteger(query.offset, 'offset', 0);

  if (limit < 1 || limit > 50) {
    throw new BadRequestException('limit must be between 1 and 50.');
  }
  if (offset < 0) {
    throw new BadRequestException('offset cannot be negative.');
  }

  return { limit, offset };
}

export function paginate<T>(items: readonly T[], query: PaginationQuery): Page<T> {
  return {
    data: items.slice(query.offset, query.offset + query.limit),
    total: items.length,
    limit: query.limit,
    offset: query.offset,
  };
}
