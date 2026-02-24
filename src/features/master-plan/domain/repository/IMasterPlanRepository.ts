// src/features/master-plan/domain/repository/IMasterPlanRepository.ts

// import { MasterPlanPagingFilterDto } from '../../presentation/dto/MasterPlanPagingFilterDto';
import { MasterPlanEntity } from '../entity/MasterPlanEntity';

import {
  PagingDataResponse,
  PagingRequestDto,
} from 'src/core/domain/DataTransferObject';

export interface IMasterPlanRepository {
  findAll(
    filters: PagingRequestDto,
  ): Promise<PagingDataResponse<MasterPlanEntity>>;
  findById(id: string): Promise<MasterPlanEntity | null>;
  create(entity: MasterPlanEntity): Promise<MasterPlanEntity>;
  update(entity: MasterPlanEntity): Promise<MasterPlanEntity>;
  delete(id: string): Promise<void>;
}
