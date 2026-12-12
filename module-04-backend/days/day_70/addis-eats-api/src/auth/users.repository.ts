import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { StoredUser } from './auth.types';

@Injectable()
export class UsersRepository {
  private readonly users = new Map<string, StoredUser>();

  create(user: Omit<StoredUser, 'id'>): StoredUser {
    const newUser: StoredUser = { id: randomUUID(), ...user };
    this.users.set(newUser.id, newUser);
    return newUser;
  }

  upsertSeeded(user: StoredUser): StoredUser {
    const existingById = this.users.get(user.id);
    if (existingById) return existingById;

    const existing = this.findByEmail(user.email);
    if (existing && existing.id !== user.id) this.users.delete(existing.id);
    this.users.set(user.id, user);
    return user;
  }

  findByEmail(email: string): StoredUser | undefined {
    return [...this.users.values()].find((user) => user.email === email);
  }

  findById(id: string): StoredUser | undefined {
    return this.users.get(id);
  }

  all(): StoredUser[] {
    return [...this.users.values()];
  }
}
