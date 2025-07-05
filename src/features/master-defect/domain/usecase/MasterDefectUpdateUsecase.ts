// File : src/features/master-defect/domain/usecase/MasterDefectUpdateUsecase.ts
import { Injectable,Inject } from '@nestjs/common';
import { IMasterDefectRepository } from '../repository/IMasterDefectRepository';

@Injectable()
export class MasterDefectUpdateUsecase {
  constructor(
    @Inject('IMasterDefectRepository')
    private readonly repository: IMasterDefectRepository,
  ) {}

  async execute(rowguid: string, update: { idfct?: string }): Promise<void> {
    return this.repository.update(rowguid,update);
  }
}