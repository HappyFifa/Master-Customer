// src/features/master-plan/presentation/dto/MasterPlanRequestDto.ts

import { Expose, Type } from 'class-transformer';
import { IsString, IsOptional, IsNumber, IsBoolean } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class MasterPlanRequestDto {
  @ApiProperty({ description: 'Kode plan', example: 'BASIC' })
  @Expose()
  @IsString()
  planCd: string;

  @ApiProperty({ description: 'Nama plan', example: 'Basic Plan' })
  @Expose()
  @IsString()
  planNm: string;

  @ApiPropertyOptional({
    description: 'Deskripsi plan',
    example: 'Paket basic untuk UMKM',
  })
  @Expose()
  @IsOptional()
  @IsString()
  description?: string | null;

  @ApiProperty({ description: 'Batas user', example: 10 })
  @Expose()
  @Type(() => Number)
  @IsNumber()
  userLimit: number;

  @ApiProperty({ description: 'Batas storage (MB)', example: 1000 })
  @Expose()
  @Type(() => Number)
  @IsNumber()
  storageLimit: number;

  @ApiProperty({ description: 'Harga', example: 100000 })
  @Expose()
  @Type(() => Number)
  @IsNumber()
  price: number;

  @ApiPropertyOptional({ description: 'Apakah trial', example: false })
  @Expose()
  @IsOptional()
  @IsBoolean()
  isTrial?: boolean;

  @ApiPropertyOptional({ description: 'Apakah aktif', example: true })
  @Expose()
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({
    description: 'Tanggal dibuat',
    example: '2025-08-02T00:00:00.000Z',
  })
  @Expose()
  @IsOptional()
  @IsString()
  createdDt?: string;

  @ApiProperty({ description: 'Pembuat', example: 'admin' })
  @Expose()
  @IsString()
  createdBy: string;
}

// src/features/master-plan/presentation/dto/MasterPlanResponseDto.ts

export class MasterPlanResponseDto {}
