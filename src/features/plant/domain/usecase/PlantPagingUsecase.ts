import { Injectable, Inject } from '@nestjs/common';
import { IPlantRepository } from '@/features/plant/domain/repository/IPlantRepository';
import {
  PagingDataResponse,
  PagingRequestDto,
} from '@/core/domain/DataTransferObject';
import { PlantEntity } from '@/features/plant/domain/entity/PlantEntity';

@Injectable()
export class PlantPagingUsecase {
  constructor(
    @Inject('IPlantRepository')
    private readonly repository: IPlantRepository,
  ) {}

  async execute(
    filters: PagingRequestDto,
  ): Promise<PagingDataResponse<PlantEntity>> {
    console.info({ type: 'PlantPagingUsecase', filters });
    return this.repository.findAll(filters);
  }
}
