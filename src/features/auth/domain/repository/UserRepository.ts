// File: src/features/auth/domain/repository/UserRepository.ts

import { IUserRepository } from './IUserRepository';
import { UserDatasource } from '../../data/datasource/UserDatasource';
import { UserEntity as Entity,
  CompanyEntity} from '../entity/UserEntity';
import { Injectable } from '@nestjs/common';

@Injectable()
export class UserRepository implements IUserRepository {
  constructor(private readonly datasource: UserDatasource) { }

  findByUsername(email: string): Promise<Entity | null> {
    return this.datasource.findByUsername(email);
  }

  findByCompanyEmail(companyEmail: string): Promise<CompanyEntity | null> {
    return this.datasource.findByCompanyEmail(companyEmail);
  }

  findByUserEmail(userEmail: string): Promise<boolean> {
    return this.datasource.findByUserEmail(userEmail);
  }

  findById(userId: string): Promise<Entity | null> {
    return this.datasource.findById(userId);
  }

  create(user: CompanyEntity): Promise<CompanyEntity> {
    return this.datasource.create(user);
  }
}
