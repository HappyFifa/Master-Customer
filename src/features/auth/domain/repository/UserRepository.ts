// File: src/features/auth/domain/repository/UserRepository.ts

import { IUserRepository } from './IUserRepository';
import { UserDatasource } from '../../data/datasource/UserDatasource';
import { UserEntity as Entity} from '../entity/UserEntity';
import { Injectable } from '@nestjs/common';

@Injectable()
export class UserRepository implements IUserRepository {
  constructor(private readonly datasource: UserDatasource) { }

  findByUsername(email: string): Promise<Entity | null> {
    return this.datasource.findByUsername(email);
  }

  create(user: Entity): Promise<Entity> {
    return this.datasource.create(user);
  }
}
