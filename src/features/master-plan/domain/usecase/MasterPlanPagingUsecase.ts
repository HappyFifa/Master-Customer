import { Injectable, Inject, Logger } from '@nestjs/common';
import { IMasterPlanRepository } from '../repository/IMasterPlanRepository';
import { PagingDataResponse, PagingRequestDto, SearchDto } from 'src/core/domain/DataTransferObject';
import { MasterPlanEntity } from '../entity/MasterPlanEntity';
import { PrismaWhereUtil } from 'src/core/utils/prisma-where.util';

@Injectable()
export class MasterPlanPagingUsecase {
  constructor(
    @Inject('IMasterPlanRepository')
    private readonly repository: IMasterPlanRepository,
  ) { }

  async execute(
    filters: PagingRequestDto
  ): Promise<PagingDataResponse<MasterPlanEntity>> {
    const myFilters = Array.isArray(filters.search) ? filters.search : [];
    const prismaWhere = PrismaWhereUtil.buildWhere(myFilters);
    console.log({"prismaWhere": prismaWhere});
    filters.search = prismaWhere;

    return this.repository.findAll(filters);
  }

}
