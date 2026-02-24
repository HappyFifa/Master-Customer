import { Injectable } from '@nestjs/common';
import { MasterPlanPagingUsecase } from './domain/usecase/MasterPlanPagingUsecase';
import { MasterPlanCreateUsecase } from './domain/usecase/MasterPlanCreateUsecase';
import { MasterPlanUpdateUsecase } from './domain/usecase/MasterPlanUpdateUsecase';
import { MasterPlanDeleteUsecase } from './domain/usecase/MasterPlanDeleteUsecase';
import { MasterPlanEntity } from './domain/entity/MasterPlanEntity';
import {
  PagingDataResponse,
  PagingRequestDto,
} from 'src/core/domain/DataTransferObject';

@Injectable()
export class MasterPlanService {
  constructor(
    private readonly pagingUsecase: MasterPlanPagingUsecase,
    private readonly createUsecase: MasterPlanCreateUsecase,
    private readonly updateUsecase: MasterPlanUpdateUsecase,
    private readonly deleteUsecase: MasterPlanDeleteUsecase,
  ) {}

  async paging(
    filters: PagingRequestDto,
  ): Promise<PagingDataResponse<MasterPlanEntity>> {
    console.info({ type: 'SERVICES', filters });
    return this.pagingUsecase.execute(filters);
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
