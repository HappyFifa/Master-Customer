// domain/usecase/MasterDefectUsecasePaging.ts
import { Injectable, Inject } from '@nestjs/common';
import { IMasterDefectRepository } from '../repository/IMasterDefectRepository';

@Injectable()
export class MasterDefectUsecasePaging {
  constructor(
    @Inject('IMasterDefectRepository')
    private readonly repository: IMasterDefectRepository,
  ) {}

  async execute(): Promise<any> {
    return this.repository.findAll();
  }
}
