// src/features/plant/data/PlantRepository.ts

import { Inject,Injectable } from '@nestjs/common';
import { IPlantRepository } from '../domain/repository/IPlantRepository';
import { PlantEntity } from '../domain/entity/PlantEntity';
import { PlantPrismaDatasource } from './datasource/PlantPrismaDatasource';
import { PagingRequestDto } from '@/core/domain/DataTransferObject';

@Injectable()
export class PlantRepository implements IPlantRepository {
  constructor(
    @Inject(PlantPrismaDatasource)
    private readonly datasource: PlantPrismaDatasource,
  ) {}

  findAll(
    filters: PagingRequestDto
  ) {
    console.info({"type":"REPOSITORY",filters})
    return this.datasource.findAll(filters);
  }

  findById(id: string): Promise<PlantEntity | null> {
    return this.datasource.findById(id);
  }
  create(entity: PlantEntity): Promise<PlantEntity> {
    return this.datasource.create(entity);
  }
  update(entity: PlantEntity): Promise<PlantEntity> {
    return this.datasource.update(entity);
  }
  delete(id: string): Promise<void> {
    return this.datasource.delete(id);
  }
}
