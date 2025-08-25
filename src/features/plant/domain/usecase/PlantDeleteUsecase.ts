import { Injectable, Inject } from '@nestjs/common';
import { IPlantRepository } from '../repository/IPlantRepository';

@Injectable()
export class PlantDeleteUsecase {
  constructor(
    @Inject('IPlantRepository')
    private readonly repository: IPlantRepository,
  ) {}

  async execute(id: string): Promise<void> {
    return this.repository.delete(id);
  }
}
