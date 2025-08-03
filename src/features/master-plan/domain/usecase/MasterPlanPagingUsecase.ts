import { Injectable, Inject } from '@nestjs/common';
import { IMasterPlanRepository } from '../repository/IMasterPlanRepository';
import { PagingDataResponse } from 'src/core/domain/DataTransferObject';
import { MasterPlanEntity } from '../entity/MasterPlanEntity';

@Injectable()
export class MasterPlanPagingUsecase {
  constructor(
    @Inject('IMasterPlanRepository')
    private readonly repository: IMasterPlanRepository,
  ) {}

  async execute(
    page: number,
    limit: number,
    search?: string,
    sortBy?: string,
    sortOrder?: 'asc' | 'desc',
    selectedFields?: string[],
    filters?: any,
  ): Promise<PagingDataResponse<MasterPlanEntity>> {
    return this.repository.findAll(
      page,
      limit,
      search,
      sortBy,
      sortOrder,
      selectedFields,
      filters,
    );
  }
}
