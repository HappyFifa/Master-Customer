import { Injectable } from '@nestjs/common';
import { MasterPlanPagingUsecase } from './domain/usecase/MasterPlanPagingUsecase';
import { MasterPlanCreateUsecase } from './domain/usecase/MasterPlanCreateUsecase';
import { MasterPlanUpdateUsecase } from './domain/usecase/MasterPlanUpdateUsecase';
import { MasterPlanDeleteUsecase } from './domain/usecase/MasterPlanDeleteUsecase';
import { MasterPlanEntity } from './domain/entity/MasterPlanEntity';
import { PagingDataResponse } from 'src/core/domain/DataTransferObject';

@Injectable()
export class MasterPlanService {
  constructor(
    private readonly pagingUsecase: MasterPlanPagingUsecase,
    private readonly createUsecase: MasterPlanCreateUsecase,
    private readonly updateUsecase: MasterPlanUpdateUsecase,
    private readonly deleteUsecase: MasterPlanDeleteUsecase,
  ) {}

  async paging(
    page: number,
    limit: number,
    search?: string,
    sortBy?: string,
    sortOrder?: 'asc' | 'desc',
    selectedFields?: string[],
    filters?: any,
  ): Promise<PagingDataResponse<MasterPlanEntity>> {
    return this.pagingUsecase.execute(
      page,
      limit,
      search,
      sortBy,
      sortOrder,
      selectedFields,
      filters,
    );
  }

  async create(dto: MasterPlanEntity): Promise<MasterPlanEntity> {
    return this.createUsecase.execute(dto);
  }

  async update(dto: MasterPlanEntity): Promise<MasterPlanEntity> {
    return this.updateUsecase.execute(dto);
  }

  async delete(id: string): Promise<void> {
    return this.deleteUsecase.execute(id);
  }
}
