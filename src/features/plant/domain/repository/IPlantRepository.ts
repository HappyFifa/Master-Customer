// src/features/plant/domain/repository/IPlantRepository.ts

import { PlantEntity } from '../entity/PlantEntity';

import { PagingDataResponse, PagingRequestDto } from 'src/core/domain/DataTransferObject';

export interface IPlantRepository {
  findAll(
    filters: PagingRequestDto
  ): Promise<PagingDataResponse<PlantEntity>>;
  findById(id: string): Promise<PlantEntity | null>;
  create(entity: PlantEntity): Promise<PlantEntity>;
  update(entity: PlantEntity): Promise<PlantEntity>;
  delete(id: string): Promise<void>;
}
