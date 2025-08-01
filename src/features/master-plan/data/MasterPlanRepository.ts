// src/features/master-plan/data/MasterPlanRepository.ts


import { Injectable } from '@nestjs/common';
import { Inject } from '@nestjs/common';
import { IMasterPlanRepository } from '../domain/repository/IMasterPlanRepository';
import { MasterPlanEntity } from '../domain/entity/MasterPlanEntity';
import { MasterPlanPrismaDatasource } from './datasource/MasterPlanPrismaDatasource';

@Injectable()
export class MasterPlanRepository implements IMasterPlanRepository {
  constructor(
    @Inject(MasterPlanPrismaDatasource)
    private readonly datasource: MasterPlanPrismaDatasource,
  ) {}

  findAll(
    page: number,
    limit: number,
    search?: string,
    sortBy?: string,
    sortOrder?: 'asc' | 'desc',
    selectedFields?: string[],
    filters?: any,
  ) {
    return this.datasource.findAll(page, limit, search, sortBy, sortOrder, selectedFields, filters);
  }

  findById(id: string): Promise<MasterPlanEntity | null> {
    return this.datasource.findById(id);
  }
  create(entity: MasterPlanEntity): Promise<MasterPlanEntity> {
    return this.datasource.create(entity);
  }
  update(entity: MasterPlanEntity): Promise<MasterPlanEntity> {
    return this.datasource.update(entity);
  }
  delete(id: string): Promise<void> {
    return this.datasource.delete(id);
  }
}
