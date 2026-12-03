import type { User } from './user.types';

export const USER_REPOSITORY = 'USER_REPOSITORY';

export interface UserRepository {
  byId(id: string): User | undefined;
  byEmail(email: string): User | undefined;
  all(): User[];
  create(user: User): User;
  updateRefreshHash(id: string, refreshHash: string | null): User | undefined;
  replaceRefreshHash(id: string, expectedHash: string, nextHash: string): boolean;
}

export class InMemoryUserRepository implements UserRepository {
  private readonly users = new Map<string, User>();

  constructor(initialUsers: User[] = []) {
    for (const user of initialUsers) this.users.set(user.id, user);
  }

  byId(id: string): User | undefined { return this.users.get(id); }
  byEmail(email: string): User | undefined {
    const normalized = email.trim().toLowerCase();
    return [...this.users.values()].find((user) => user.email === normalized);
  }
  all(): User[] { return [...this.users.values()]; }
  create(user: User): User { this.users.set(user.id, user); return user; }
  replaceRefreshHash(id: string, expectedHash: string, nextHash: string): boolean {
    const user = this.users.get(id);
    if (!user || user.refreshHash !== expectedHash) return false;
    this.users.set(id, { ...user, refreshHash: nextHash });
    return true;
  }

  updateRefreshHash(id: string, refreshHash: string | null): User | undefined {
    const user = this.users.get(id);
    if (!user) return undefined;
    const updated = { ...user, refreshHash };
    this.users.set(id, updated);
    return updated;
  }
}
