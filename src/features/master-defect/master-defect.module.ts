// master-defect.module.ts
import { Module } from '@nestjs/common';
import { MasterDefectController } from './master-defect.controller';
import { MasterDefectService } from './master-defect.service';

import { MasterDefectUsecasePaging } from './domain/usecase/MasterDefectUsecasePaging';
import { MasterDefectRepository } from './domain/repository/MasterDefectRepository';
import { MasterDefectDatasource } from './data/datasource/MasterDefectDatasource';

@Module({
  controllers: [MasterDefectController],
  providers: [
    MasterDefectDatasource,
    MasterDefectRepository,
    {
      provide: 'IMasterDefectRepository',
      useClass: MasterDefectRepository,
    },
    MasterDefectUsecasePaging,
    MasterDefectService,
  ],
  exports: [MasterDefectService],
})
export class MasterDefectModule {}
