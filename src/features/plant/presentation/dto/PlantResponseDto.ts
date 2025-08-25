// src/features/plant/presentation/dto/PlantRequestDto.ts

export class PlantRequestDto {
  
}

// src/features/plant/presentation/dto/PlantResponseDto.ts

import { Expose } from 'class-transformer';

export class PlantResponseDto {
  @Expose()
  plantId: string;
  @Expose()
  companyId: string;
  @Expose()
  plantNm: string;
  @Expose()
  createdBy: string;
  @Expose()
  createdDt: Date;
  @Expose()
  changedBy: string;
  @Expose()
  changedDt: Date;
}
