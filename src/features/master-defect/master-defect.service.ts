// File : master-defect.service.ts
import { Injectable } from '@nestjs/common';
import { MasterDefectUsecasePaging } from './domain/usecase/MasterDefectUsecasePaging';

@Injectable()
export class MasterDefectService {
  constructor(
    private readonly pagingUsecase: MasterDefectUsecasePaging,
  ) {}
  /**
   * Get paginated list of master defects
   * @param page - Page number (default: 1)
   * @param limit - Number of items per page (default: 10)
   * @returns Paginated data response
   */
  async paging(page = 1, limit = 10) {
    return this.pagingUsecase.execute(page,limit);
  }
}
