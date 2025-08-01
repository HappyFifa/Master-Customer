import { Injectable, Inject } from '@nestjs/common';
import { IMasterPlanRepository } from '../repository/IMasterPlanRepository';
import { MasterPlanEntity } from '../entity/MasterPlanEntity';

@Injectable()
export class MasterPlanCreateUsecase {
  constructor(
    @Inject('IMasterPlanRepository')
    private readonly repository: IMasterPlanRepository,
  ) {}

  async execute(data: MasterPlanEntity): Promise<MasterPlanEntity> {
    return this.repository.create(data);
  }
}
