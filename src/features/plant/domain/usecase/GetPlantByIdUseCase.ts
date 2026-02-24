// src/features/plant/domain/usecase/GetPlantByIdUseCase.ts

import { Injectable, Inject } from '@nestjs/common';
import { IPlantRepository } from '../repository/IPlantRepository';
import { PlantEntity } from '../entity/PlantEntity';

@Injectable()
export class GetPlantByIdUseCase {
  constructor(
    @Inject('IPlantRepository')
    private readonly repository: IPlantRepository,
  ) {}

  async execute(id: string): Promise<PlantEntity | null> {
    return this.repository.findById(id);
  }
}
