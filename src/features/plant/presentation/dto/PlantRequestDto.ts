// src/features/plant/presentation/dto/PlantRequestDto.ts

import { Expose } from 'class-transformer';
import { IsString, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class PlantRequestDto {
  @ApiProperty({ description: 'Kode plant', example: 'BASIC' })
  @Expose()
  @IsString()
  plantId: string;

  @ApiProperty({ description: 'Kode company', example: 'COMPANY001' })
  @Expose()
  @IsString()
  companyId: string;

  @ApiProperty({ description: 'Nama plant', example: 'Basic Plant' })
  @Expose()
  @IsString()
  plantNm: string;

  @ApiProperty({ description: 'Pembuat', example: 'admin' })
  @Expose()
  @IsString()
  createdBy: string;

  @ApiPropertyOptional({
    description: 'Tanggal dibuat',
    example: '2025-08-02T00:00:00.000Z',
  })
  @Expose()
  @IsOptional()
  @IsString()
  createdDt?: string;

  @ApiPropertyOptional({ description: 'Pengubah', example: 'admin' })
  @Expose()
  @IsOptional()
  @IsString()
  changedBy?: string;

  @ApiPropertyOptional({
    description: 'Tanggal diubah',
    example: '2025-08-02T00:00:00.000Z',
  })
  @Expose()
  @IsOptional()
  @IsString()
  changedDt?: string;
}

// src/features/plant/presentation/dto/PlantResponseDto.ts

export class PlantResponseDto {}
