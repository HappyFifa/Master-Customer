// File: src/features/auth/domain/repository/UserRepository.ts

import { ILoginRepository } from './ILoginRepository';
import { LoginDatasource } from '../../data/datasource/LoginDatasource';
import { UserEntity as Entity,
  CompanyEntity} from '../entity/UserEntity';
import { Injectable } from '@nestjs/common';

@Injectable()
export class LoginRepository implements ILoginRepository {
  constructor(private readonly datasource: LoginDatasource) { }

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
}
