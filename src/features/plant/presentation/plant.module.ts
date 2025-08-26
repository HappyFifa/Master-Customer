// src/features/plant/presentation/plant.module.ts

import { Module } from '@nestjs/common';
import { PlantController } from './plant.controller';
import { PrismaService } from '../../../core/services/prisma.service';

import { PlantService } from '../plant.service';
import { PlantPagingUsecase } from '../domain/usecase/PlantPagingUsecase';
import { PlantCreateUsecase } from '../domain/usecase/PlantCreateUsecase';
import { PlantUpdateUsecase } from '../domain/usecase/PlantUpdateUsecase';
import { PlantDeleteUsecase } from '../domain/usecase/PlantDeleteUsecase';
import { PlantRepository } from '../data/PlantRepository';
import { PlantPrismaDatasource } from '../data/datasource/PlantPrismaDatasource';

@Module({
  controllers: [PlantController],
  providers: [
    PrismaService,
    PlantService,
    PlantPagingUsecase,
    PlantCreateUsecase,
    PlantUpdateUsecase,
    PlantDeleteUsecase,
    {
      provide: 'IPlantRepository',
      useClass: PlantRepository,
    },
    {
      provide: PlantPrismaDatasource,
      useClass: PlantPrismaDatasource,
    },
  ],
  // exports: [PlantRepository],
})
export class PlantModule {}
