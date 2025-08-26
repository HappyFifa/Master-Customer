import { Injectable, Inject } from '@nestjs/common';
import { IPlantRepository } from '../repository/IPlantRepository';
import { PlantEntity } from '../entity/PlantEntity';

@Injectable()
export class PlantCreateUsecase {
  constructor(
    @Inject('IPlantRepository')
    private readonly repository: IPlantRepository,
  ) {}

  async execute(data: PlantEntity): Promise<PlantEntity> {
    return this.repository.create(data);
  }
}
