import { IUserRepository } from './IUserRepository';
import { UserDatasource } from '../../data/datasource/UserDatasource';
import { UserEntity } from '../entity/UserEntity';
import { Injectable } from '@nestjs/common';

@Injectable()
export class UserRepository implements IUserRepository {
  constructor(private readonly datasource: UserDatasource) { }

  findByUsername(username: string): Promise<UserEntity | null> {
    return this.datasource.findByUsername(username);
  }

  create(user: UserEntity): Promise<UserEntity> {
    return this.datasource.create(user);
  }
}
