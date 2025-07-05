// File : src/features/master-defect/domain/usecase/MasterDefectUpdateUsecase.ts
import { Injectable,Inject } from '@nestjs/common';
import { IMasterDefectRepository } from '../repository/IMasterDefectRepository';

@Injectable()
export class MasterDefectDeleteUsecase {
  constructor(
    @Inject('IMasterDefectRepository')
    private readonly repository: IMasterDefectRepository,
  ) {}

  async execute(rowguid: string): Promise<void> {
    return this.repository.delete(rowguid);
  }
}