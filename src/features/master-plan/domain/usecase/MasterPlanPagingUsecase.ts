import { Injectable, Inject } from '@nestjs/common';
import { IMasterPlanRepository } from '@/features/master-plan/domain/repository/IMasterPlanRepository';
import {
  PagingDataResponse,
  PagingRequestDto,
} from '@/core/domain/DataTransferObject';
import { MasterPlanEntity } from '@/features/master-plan/domain/entity/MasterPlanEntity';

@Injectable()
export class MasterPlanPagingUsecase {
  constructor(
    @Inject('IMasterPlanRepository')
    private readonly repository: IMasterPlanRepository,
  ) {}

  async execute(
    filters: PagingRequestDto,
  ): Promise<PagingDataResponse<MasterPlanEntity>> {
    console.info({ type: 'MasterPlanPagingUsecase', filters });
    return this.repository.findAll(filters);
  }
}
