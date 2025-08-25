// File: src/features/auth/domain/repository/UserRepository.ts

import { IRegisterRepository } from './IRegisterRepository';
import { RegisterDatasource } from '../../data/datasource/RegisterDatasource';
import { UserEntity as Entity,
  CompanyEntity} from '../entity/UserEntity';
import { Injectable } from '@nestjs/common';

@Injectable()
export class RegisterRepository implements IRegisterRepository {
  constructor(private readonly datasource: RegisterDatasource) { }
  create(user: CompanyEntity): Promise<CompanyEntity> {
    return this.datasource.create(user);
  }
}
