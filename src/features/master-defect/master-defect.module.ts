// File : master-defect.module.ts
import { Module } from '@nestjs/common';
import { MasterDefectController } from './master-defect.controller';
import { MasterDefectService } from './master-defect.service';
import { MasterDefectPagingUsecase } from './domain/usecase/MasterDefectPagingUsecase';
import { MasterDefectRepository } from './domain/repository/MasterDefectRepository';
import { MasterDefectDatasource } from './data/datasource/MasterDefectDatasource';
import { PrismaService } from 'src/core/services/prisma.service';
import { MasterDefectCreateUsecase } from './domain/usecase/MasterDefectCreateUsecase';
import { MasterDefectUpdateUsecase } from './domain/usecase/MasterDefectUpdateUsecase';
import { MasterDefectDeleteUsecase } from './domain/usecase/MasterDefectDeleteUsecase';

@Module({
  controllers: [MasterDefectController],
  providers: [
    PrismaService,  // ✅ Tambah di providers!
    MasterDefectDatasource,
    {
      provide: 'IMasterDefectRepository',
      useClass: MasterDefectRepository,
    },
    MasterDefectPagingUsecase,
    MasterDefectCreateUsecase,
    MasterDefectUpdateUsecase,
    MasterDefectDeleteUsecase,
    MasterDefectService,
  ],
  exports: [MasterDefectService],
})
export class MasterDefectModule {}
