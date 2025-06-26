import { IUserRepository } from '../domain/repository/user.repository';
import { IUserDatasource } from './datasource/user.datasource';
import { UserEntity } from '../domain/entity/user.entity';

export class UserRepositoryImpl implements IUserRepository {
  constructor(private readonly datasource: IUserDatasource) {}

  findByUsername(username: string): Promise<UserEntity | null> {
    return this.datasource.findByUsername(username);
  }

  create(user: UserEntity): Promise<UserEntity> {
    return this.datasource.create(user);
  }
}
