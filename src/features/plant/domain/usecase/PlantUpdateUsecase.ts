import { Injectable, Inject } from '@nestjs/common';
import { IPlantRepository } from '../repository/IPlantRepository';
import { PlantEntity } from '../entity/PlantEntity';

@Injectable()
export class PlantUpdateUsecase {
  constructor(
    @Inject('IPlantRepository')
    private readonly repository: IPlantRepository,
  ) {}

  async execute(data: PlantEntity): Promise<PlantEntity> {
    return this.repository.update(data);
  }
}
