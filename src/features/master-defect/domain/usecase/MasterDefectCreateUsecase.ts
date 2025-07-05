// domain/usecase/MasterDefectUsecaseCreate.ts
import { Injectable, Inject } from '@nestjs/common';
import { IMasterDefectRepository } from '../repository/IMasterDefectRepository';
import { MasterDefectEntity } from '../entity/MasterDefectEntity';

@Injectable()
export class MasterDefectCreateUsecase {
  constructor(
    @Inject('IMasterDefectRepository')
    private readonly repository: IMasterDefectRepository,
  ) {}

  async execute(data: MasterDefectEntity): Promise<void> {
    return this.repository.create(data);
  }
}