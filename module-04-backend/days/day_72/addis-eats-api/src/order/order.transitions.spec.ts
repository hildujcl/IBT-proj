import { isAllowedStatusTransition, TRANSITIONS } from './order.types';
import type { OrderStatus } from './order.types';

describe('order status transition table', () => {
  const statuses: OrderStatus[] = [
    'Pending',
    'Confirmed',
    'Preparing',
    'Ready',
    'Delivered',
    'Cancelled',
  ];

  it('defines a transition list for every status', () => {
    expect(Object.keys(TRANSITIONS).sort()).toEqual([...statuses].sort());
  });

  it.each(
    statuses.flatMap((from) =>
      statuses.map((to) => [from, to, TRANSITIONS[from].includes(to as never)] as const),
    ),
  )('allows %s -> %s: %s', (from, to, expected) => {
    expect(isAllowedStatusTransition(from, to)).toBe(expected);
  });

  it('contains exactly the six permitted transitions', () => {
    const allowedCount = statuses.reduce(
      (total, status) => total + TRANSITIONS[status].length,
      0,
    );
    expect(allowedCount).toBe(6);
  });
});
