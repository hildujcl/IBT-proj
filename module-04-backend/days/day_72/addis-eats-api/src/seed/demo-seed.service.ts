import { Inject, Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { hash } from 'bcryptjs';
import { appConfig } from '../config/configuration';
import { UsersRepository } from '../auth/users.repository';
import type { StoredUser } from '../auth/auth.types';
import { ORDER_REPOSITORY } from '../order/order.repository';
import type { OrderRepository } from '../order/order.repository';
import { seedOrders } from '../order/seed-orders';
import { appLogger } from '../common/logging/logging.config';

@Injectable()
export class DemoSeedService implements OnApplicationBootstrap {
  constructor(
    private readonly usersRepository: UsersRepository,
    @Inject(ORDER_REPOSITORY) private readonly ordersRepository: OrderRepository,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    const customerHash = await hash(appConfig.seedPassword, 12);
    const staffHash = await hash(appConfig.staffPassword, 12);

    const users: StoredUser[] = [
      {
        id: 'seed-customer-1',
        name: 'Hana Customer',
        email: 'customer.one@example.test',
        passwordHash: customerHash,
        role: 'CUSTOMER',
      },
      {
        id: 'seed-customer-2',
        name: 'Abel Customer',
        email: 'customer.two@example.test',
        passwordHash: customerHash,
        role: 'CUSTOMER',
      },
      {
        id: 'seed-staff',
        name: appConfig.staffName,
        email: appConfig.staffEmail,
        passwordHash: staffHash,
        role: 'STAFF',
      },
      {
        id: 'seed-admin',
        name: 'Local Admin',
        email: 'admin@example.test',
        passwordHash: customerHash,
        role: 'ADMIN',
      },
      {
        id: 'seed-restaurant',
        name: 'Local Restaurant Account',
        email: 'restaurant@example.test',
        passwordHash: customerHash,
        role: 'RESTAURANT',
        restaurantId: 1,
      },
    ];

    for (const user of users) this.usersRepository.upsertSeeded(user);
    for (const order of seedOrders) {
      if (!this.ordersRepository.byId(order.id)) this.ordersRepository.create(order);
    }

    appLogger.info(
      { seededUsers: users.length, customerAccounts: 2, seededOrders: seedOrders.length },
      'Day 70 demo seed completed idempotently',
    );
  }
}
