import { Injectable } from '@nestjs/common';
import { UserEntity } from '../../domain/entity/user.entity';

export interface IUserDatasource {
  findByUsername(username: string): Promise<UserEntity | null>;
  create(user: UserEntity): Promise<UserEntity>;
}
@Injectable()
export class UserDatasource implements IUserDatasource {
  private users: UserEntity[] = [];

  async findByUsername(username: string): Promise<UserEntity | null> {
    return this.users.find(user => user.username === username) || null;
  }

  async create(user: UserEntity): Promise<UserEntity> {
    this.users.push(user);
    return user;
  }
}