// src/features/master-plan/presentation/dto/MasterPlanRequestDto.ts


import { Expose } from 'class-transformer';
import { IsString, IsOptional, IsNumber, IsBoolean } from 'class-validator';

export class MasterPlanRequestDto {
  @Expose()
  @IsString()
  planCd: string;
  @Expose()
  @IsString()
  planNm: string;
  @Expose()
  @IsOptional()
  @IsString()
  description?: string | null;
  @Expose()
  @IsNumber()
  userLimit: number;
  @Expose()
  @IsNumber()
  storageLimit: number;
  @Expose()
  @IsNumber()
  price: number;
  @Expose()
  @IsOptional()
  @IsBoolean()
  isTrial?: boolean;
  @Expose()
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
  @Expose()
  @IsString()
  createdBy: string;
}

// src/features/master-plan/presentation/dto/MasterPlanResponseDto.ts

export class MasterPlanResponseDto {
  
}
