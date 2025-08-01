// src/features/master-plan/presentation/master-plan.module.ts

import { Module } from '@nestjs/common';
import { MasterPlanController } from './master-plan.controller';
import { PrismaService } from '../../../core/services/prisma.service';

import { MasterPlanService } from '../master-plan.service';
import { MasterPlanPagingUsecase } from '../domain/usecase/MasterPlanPagingUsecase';
import { MasterPlanCreateUsecase } from '../domain/usecase/MasterPlanCreateUsecase';
import { MasterPlanUpdateUsecase } from '../domain/usecase/MasterPlanUpdateUsecase';
import { MasterPlanDeleteUsecase } from '../domain/usecase/MasterPlanDeleteUsecase';
import { MasterPlanRepository } from '../data/MasterPlanRepository';
import { MasterPlanPrismaDatasource } from '../data/datasource/MasterPlanPrismaDatasource';

@Module({
  controllers: [MasterPlanController],
  providers: [
    PrismaService,
    MasterPlanService,
    MasterPlanPagingUsecase,
    MasterPlanCreateUsecase,
    MasterPlanUpdateUsecase,
    MasterPlanDeleteUsecase,
    {
      provide: 'IMasterPlanRepository',
      useClass: MasterPlanRepository,
    },
    {
      provide: MasterPlanPrismaDatasource,
      useClass: MasterPlanPrismaDatasource,
    },
  ],
  // exports: [MasterPlanRepository],
})
export class MasterPlanModule {}
