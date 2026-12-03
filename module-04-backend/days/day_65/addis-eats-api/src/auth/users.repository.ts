import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';

import type { StoredUser } from './auth.types';

@Injectable()
export class UsersRepository {
  private readonly users = new Map<string, StoredUser>();

  create(user: Omit<StoredUser, 'id'>): StoredUser {
    const newUser: StoredUser = {
      id: randomUUID(),
      ...user,
    };

    this.users.set(newUser.id, newUser);

    return newUser;
  }

  findByEmail(email: string): StoredUser | undefined {
    return [...this.users.values()].find((user) => user.email === email);
  }

  findById(id: string): StoredUser | undefined {
    return this.users.get(id);
  }
}
