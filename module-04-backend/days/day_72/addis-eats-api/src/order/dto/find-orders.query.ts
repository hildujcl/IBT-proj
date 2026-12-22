import { BadRequestException } from '@nestjs/common';
import { validatePaginationQuery } from '../../common/pagination/page';
import type { Area, OrderStatus } from '../order.types';

export type OrderSort = 'asc' | 'desc' | 'totalSantim' | '-totalSantim';

export class FindOrdersQuery {
  status?: OrderStatus;
  area?: Area;
  limit = 20;
  offset = 0;
  sort: OrderSort = 'desc';
}

const validStatuses: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Preparing',
  'Ready',
  'Delivered',
  'Cancelled',
];

const validAreas: Area[] = ['Bole', 'Kazanchis', 'Piazza', 'Mexico', 'Sarbet'];

export function validateFindOrdersQuery(
  query: Record<string, unknown>,
): FindOrdersQuery {
  const dto = new FindOrdersQuery();

  if (query.status !== undefined) {
    if (
      typeof query.status !== 'string' ||
      !validStatuses.includes(query.status as OrderStatus)
    ) {
      throw new BadRequestException('Invalid order status.');
    }

    dto.status = query.status as OrderStatus;
  }

  if (query.area !== undefined) {
    if (
      typeof query.area !== 'string' ||
      !validAreas.includes(query.area as Area)
    ) {
      throw new BadRequestException('Invalid delivery area.');
    }

    dto.area = query.area as Area;
  }

  const pagination = validatePaginationQuery(query);
  dto.limit = pagination.limit;
  dto.offset = pagination.offset;

  if (query.sort !== undefined) {
    const validSorts: OrderSort[] = [
      'asc',
      'desc',
      'totalSantim',
      '-totalSantim',
    ];

    if (
      typeof query.sort !== 'string' ||
      !validSorts.includes(query.sort as OrderSort)
    ) {
      throw new BadRequestException(
        'sort must be asc, desc, totalSantim, or -totalSantim.',
      );
    }

    dto.sort = query.sort as OrderSort;
  }

  return dto;
}
