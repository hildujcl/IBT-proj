import { OrderPolicy } from './order.policy';
import type { AuthUser } from '../auth/auth.types';
import type { Order } from './order.types';

describe('OrderPolicy', () => {
  const policy = new OrderPolicy();
  const order = {
    id: 12,
    owner: { id: 'dawit-user-id', name: 'Dawit', email: 'dawit@example.com' },
    restaurantId: 2,
  } as Order;

  it('allows the customer who owns the order', () => {
    const dawit: AuthUser = {
      id: 'dawit-user-id', name: 'Dawit', email: 'dawit@example.com', role: 'CUSTOMER',
    };
    expect(policy.can(dawit, order)).toBe(true);
  });

  it('does not allow another customer to watch the order', () => {
    const almaz: AuthUser = {
      id: 'almaz-user-id', name: 'Almaz', email: 'almaz@example.com', role: 'CUSTOMER',
    };
    expect(policy.can(almaz, order)).toBe(false);
  });

  it('does not reveal whether a missing order exists', () => {
    const almaz: AuthUser = {
      id: 'almaz-user-id', name: 'Almaz', email: 'almaz@example.com', role: 'CUSTOMER',
    };
    expect(policy.can(almaz, undefined)).toBe(false);
  });
});
