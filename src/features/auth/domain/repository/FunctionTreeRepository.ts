// File: src/features/auth/domain/repository/FunctionTreeRepository.ts

import { IFunctionTreeRepository } from './IFunctionTreeRepository';
import { FunctionTreeDatasource } from '../../data/datasource/FunctionTreeDatasource';
import { MenuEntity } from '../entity/MenuEntity';
import { Injectable } from '@nestjs/common';

@Injectable()
export class FunctionTreeRepository implements IFunctionTreeRepository {
  constructor(private readonly datasource: FunctionTreeDatasource) {}

  getFunctionTreeOptimized(): Promise<MenuEntity[]> {
    return this.datasource.getFunctionTreeOptimized();
  }
}
