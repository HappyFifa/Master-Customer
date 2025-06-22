// File : master-defect.service.ts
import { Injectable } from '@nestjs/common';
import { MasterDefectUsecasePaging } from './domain/usecase/MasterDefectUsecasePaging';

@Injectable()
export class MasterDefectService {
  constructor(
    private readonly pagingUsecase: MasterDefectUsecasePaging,
  ) {}

  async paging() {
    return this.pagingUsecase.execute();
  }
}
