import { Injectable } from '@nestjs/common';
import { PlantPagingUsecase } from './domain/usecase/PlantPagingUsecase';
import { PlantCreateUsecase } from './domain/usecase/PlantCreateUsecase';
import { PlantUpdateUsecase } from './domain/usecase/PlantUpdateUsecase';
import { PlantDeleteUsecase } from './domain/usecase/PlantDeleteUsecase';
import { PlantEntity } from './domain/entity/PlantEntity';
import {
  PagingDataResponse,
  PagingRequestDto,
} from 'src/core/domain/DataTransferObject';

@Injectable()
export class PlantService {
  constructor(
    private readonly pagingUsecase: PlantPagingUsecase,
    private readonly createUsecase: PlantCreateUsecase,
    private readonly updateUsecase: PlantUpdateUsecase,
    private readonly deleteUsecase: PlantDeleteUsecase,
  ) {}

  async paging(
    filters: PagingRequestDto,
  ): Promise<PagingDataResponse<PlantEntity>> {
    console.info({ type: 'SERVICES', filters });
    return this.pagingUsecase.execute(filters);
  }

  async create(dto: PlantEntity): Promise<PlantEntity> {
    return this.createUsecase.execute(dto);
  }

  async update(dto: PlantEntity): Promise<PlantEntity> {
    return this.updateUsecase.execute(dto);
  }

  async delete(id: string): Promise<void> {
    return this.deleteUsecase.execute(id);
  }
}
