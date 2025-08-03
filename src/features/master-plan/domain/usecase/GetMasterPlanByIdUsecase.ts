// src/features/master-plan/domain/usecase/GetMasterPlanByIdUsecase.ts

import { IMasterPlanRepository } from '../repository/IMasterPlanRepository';
import { MasterPlanEntity } from '../entity/MasterPlanEntity';

export class GetMasterPlanByIdUsecase {
  constructor(private readonly repository: IMasterPlanRepository) {}

  async execute(id: string): Promise<MasterPlanEntity | null> {
    return this.repository.findById(id);
  }
}
