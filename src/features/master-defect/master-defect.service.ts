// File : master-defect.service.ts
import { Injectable } from '@nestjs/common';
import { MasterDefectPagingUsecase } from './domain/usecase/MasterDefectPagingUsecase';
import { MasterDefectCreateUsecase } from './domain/usecase/MasterDefectCreateUsecase';
import { MasterDefectEntity } from './domain/entity/MasterDefectEntity';
import { MasterDefectCreateDto } from './presentation/dto/MasterDefectCreateDto';


@Injectable()
export class MasterDefectService {
  constructor(
    private readonly pagingUsecase: MasterDefectPagingUsecase,
    private readonly createUsecase: MasterDefectCreateUsecase,
  ) {}
  /**
   * Get paginated list of master defects
   * @param page - Page number (default: 1)
   * @param limit - Number of items per page (default: 10)
   * @returns Paginated data response
   */
  async paging(page = 1, limit = 10) {
    return this.pagingUsecase.execute(page, limit);
  }
  /**
   * Get master defect by ID
   * @param dfctId - Defect ID
   * @returns Master defect entity
   */
  // async findById(dfctId: number) {
  //   return this.pagingUsecase.repository.findById(dfctId);
  // }
  /**
   * Create a new master defect
   * @param data - Master defect data
   * @returns Created master defect entity
   */
  async create(dto: MasterDefectCreateDto): Promise<void> {
    const entity = new MasterDefectEntity(
      dto.areaId,
      dto.dfctId,
      dto.rowguid,
      dto.idfctNo,
      dto.idfct,
    );
    return this.createUsecase.execute(entity);
  }
}
