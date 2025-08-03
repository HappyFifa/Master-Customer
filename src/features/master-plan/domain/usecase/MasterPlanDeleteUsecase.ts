import { Injectable, Inject } from '@nestjs/common';
import { IMasterPlanRepository } from '../repository/IMasterPlanRepository';

@Injectable()
export class MasterPlanDeleteUsecase {
  constructor(
    @Inject('IMasterPlanRepository')
    private readonly repository: IMasterPlanRepository,
  ) {}

  async execute(id: string): Promise<void> {
    return this.repository.delete(id);
  }
}
