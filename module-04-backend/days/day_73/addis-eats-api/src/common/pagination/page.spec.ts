import { BadRequestException } from '@nestjs/common';
import { paginate, validatePaginationQuery } from './page';

describe('shared pagination', () => {
  it('uses the documented defaults', () => {
    expect(validatePaginationQuery({})).toEqual({ limit: 20, offset: 0 });
  });

  it('returns the requested slice and total before slicing', () => {
    expect(paginate(['a', 'b', 'c', 'd'], { limit: 2, offset: 1 })).toEqual({
      data: ['b', 'c'],
      total: 4,
      limit: 2,
      offset: 1,
    });
  });

  it.each([
    [{ limit: '0' }, 'limit must be between 1 and 50.'],
    [{ limit: '51' }, 'limit must be between 1 and 50.'],
    [{ limit: '1.5' }, 'limit must be an integer.'],
    [{ offset: '-1' }, 'offset cannot be negative.'],
    [{ offset: 'abc' }, 'offset must be an integer.'],
  ])('rejects invalid query %o', (query, message) => {
    try {
      validatePaginationQuery(query);
      throw new Error('Expected validation to fail.');
    } catch (error: unknown) {
      expect(error).toBeInstanceOf(BadRequestException);
      expect((error as BadRequestException).message).toContain(message);
    }
  });
});
