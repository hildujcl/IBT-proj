import { DemoSeedService } from './demo-seed.service';
import { UsersRepository } from '../auth/users.repository';
import { InMemoryOrderRepository } from '../order/order.repository';

describe('DemoSeedService', () => {
  it('can run twice without duplicating seeded users or orders', async () => {
    const usersRepository = new UsersRepository();
    const ordersRepository = new InMemoryOrderRepository();
    const seedService = new DemoSeedService(usersRepository, ordersRepository);

    await seedService.onApplicationBootstrap();
    await seedService.onApplicationBootstrap();

    expect(usersRepository.all()).toHaveLength(5);
    expect(usersRepository.all().filter((user) => user.role === 'CUSTOMER')).toHaveLength(2);
    expect(new Set(usersRepository.all().map((user) => user.role))).toEqual(
      new Set(['CUSTOMER', 'STAFF', 'ADMIN', 'RESTAURANT']),
    );
    expect(ordersRepository.all()).toHaveLength(6);
    expect(new Set(ordersRepository.all().map((order) => order.status))).toEqual(
      new Set(['Pending', 'Confirmed', 'Preparing', 'Ready', 'Delivered', 'Cancelled']),
    );
  });
});
