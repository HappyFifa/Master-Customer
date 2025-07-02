// domain/usecase/MasterDefectUsecaseCreate.ts
import { Injectable, Inject } from '@nestjs/common';
import { IMasterDefectRepository } from '../repository/IMasterDefectRepository';

@Injectable()
export class MasterDefectCreateUsecase {
  constructor(
    @Inject('IMasterDefectRepository')
    private readonly repository: IMasterDefectRepository,
  ) {}

  async execute(data: any): Promise<any> {
    return this.repository.create(data);
  }
}