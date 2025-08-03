// src/features/master-plan/domain/repository/IMasterPlanRepository.ts

import { MasterPlanEntity } from '../entity/MasterPlanEntity';

import { PagingDataResponse } from 'src/core/domain/DataTransferObject';

export interface IMasterPlanRepository {
  findAll(
    page: number,
    limit: number,
    search?: string,
    sortBy?: string,
    sortOrder?: 'asc' | 'desc',
    selectedFields?: string[],
    filters?: any,
  ): Promise<PagingDataResponse<MasterPlanEntity>>;
  findById(id: string): Promise<MasterPlanEntity | null>;
  create(entity: MasterPlanEntity): Promise<MasterPlanEntity>;
  update(entity: MasterPlanEntity): Promise<MasterPlanEntity>;
  delete(id: string): Promise<void>;
}
