// src/features/master-customer/presentation/dto/CustomerRequestDto.ts

import { Expose } from 'class-transformer';
import {
  IsString,
  IsOptional,
  IsDateString,
  IsNotEmpty,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CustomerRequestDto {
  @ApiProperty({ description: 'ID Customer', example: 'CUST001' })
  @Expose()
  @IsString()
  @IsNotEmpty()
  customerId: string;

  @ApiProperty({ description: 'ID Company', example: 'COMP001' })
  @Expose()
  @IsString()
  @IsNotEmpty()
  companyId: string;

  @ApiProperty({ description: 'Nama Customer', example: 'CUSTOMER001' })
  @Expose()
  @IsString()
  @IsNotEmpty()
  customerNm: string;

  @ApiProperty({ description: 'Dibuat oleh', example: 'admin' })
  @Expose()
  @IsString()
  @IsNotEmpty()
  createdBy: string;

  @ApiPropertyOptional({
    description: 'Tanggal dibuat',
    example: '2024-01-01T00:00:00.000Z',
  })
  @Expose()
  @IsOptional()
  @IsDateString()
  createdDt?: string;

  @ApiProperty({ description: 'Diubah oleh', example: 'admin' })
  @Expose()
  @IsString()
  @IsNotEmpty()
  changedBy: string;

  @ApiPropertyOptional({
    description: 'Tanggal diubah',
    example: '2024-01-01T00:00:00.000Z',
  })
  @Expose()
  @IsOptional()
  @IsDateString()
  changedDt?: string;
}
