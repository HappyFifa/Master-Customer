// File: src/core/domain/DataTransferObject.ts
// This file defines the Data Transfer Objects (DTOs) used in the application.

import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsArray, IsNumber, IsOptional, IsString, ValidateNested } from "class-validator";

export interface DataResponse<T> {
  [x: string]: any;
  data: T;
  message: string;
}

export interface PagingDataResponse<T> {
  data: T[];
  message?: string;
  currentPage: number;
  totalItems: number;
  totalPages: number;
}
export class SortDto {
  @ApiProperty({
    description: 'Field to sort',
    example: 'planCd'
  })
  @IsString()
  field: string;

  @ApiProperty({
    description: 'Sort direction',
    example: 'asc'
  })
  @IsString()
  direction: 'asc' | 'desc' | 'des';
};

export class SearchDto {
  @ApiProperty({
    description: 'Field to search',
    example: 'planCd'
  })
  @IsString()
  field: string;

  @ApiProperty({
    description: 'Data type to search',
    example: 'string'
  })
  @IsString()
  type: string;

  @ApiProperty({
    description: 'Operator to search',
    example: 'contains'
  })
  @IsString()
  operator: string;

  @ApiProperty({
    description: 'Value to search',
    example: ''
  })
  @IsOptional()
  value?: any; // Changed from string to any to support various data types
}

export class PagingRequestDto {
  @ApiProperty({ description: 'Page number', example: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber({ allowNaN: false })
  page?: number;

  @ApiProperty({ description: 'Items per page', example: 10 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber({ allowNaN: false })
  limit?: number;

  @ApiPropertyOptional({ description: 'Quick Search keyword' })
  @IsOptional()
  @IsString()
  quickSearch?: string;

  @ApiPropertyOptional({
    description: 'Search keyword',
    type: SearchDto, // ubah dari [SearchDto] menjadi SearchDto
    example: `[
{"field":"planCd","type":"string","operator":"contains","value":"3"},
{"field":"planNm","type":"string","operator":"contains","value":"P"},
{"field":"createdDt","type":"date","operator":"between","value":["2025-08-06T17:00:00.000Z","2025-08-10T17:00:00.000Z"]}
]`// ubah dari array ke object
  })
  @IsOptional()
  @Type(() => SearchDto)
  search?: SearchDto;

  @ApiPropertyOptional({
    description: 'Sort by field',
    type: SortDto, // ubah dari [SortDto] menjadi SortDto
    example: `[
{"field":"planCd","direction":"asc"},
{"field":"createdDt","direction":"des"}
]`// ubah dari array ke object
  })
  @IsOptional()
  @Type(() => SortDto)
  sort?: SortDto;
}