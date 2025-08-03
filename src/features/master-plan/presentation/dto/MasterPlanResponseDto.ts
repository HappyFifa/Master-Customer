// src/features/master-plan/presentation/dto/MasterPlanRequestDto.ts

export class MasterPlanRequestDto {
  
}

// src/features/master-plan/presentation/dto/MasterPlanResponseDto.ts

import { Expose } from 'class-transformer';

export class MasterPlanResponseDto {
  @Expose()
  planCd: string;
  @Expose()
  planNm: string;
  @Expose()
  description: string | null;
  @Expose()
  userLimit: number;
  @Expose()
  storageLimit: number;
  @Expose()
  price: number;
  @Expose()
  isTrial: boolean;
  @Expose()
  isActive: boolean;
  @Expose()
  createdDt: Date;
  @Expose()
  createdBy: string;
}
