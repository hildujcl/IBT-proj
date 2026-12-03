import { Module } from '@nestjs/common';
import { USER_REPOSITORY, InMemoryUserRepository } from './user.repository';

@Module({
  providers: [{ provide: USER_REPOSITORY, useFactory: () => new InMemoryUserRepository() }],
  exports: [USER_REPOSITORY],
})
export class UsersModule {}
