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
  @ApiPropertyOptional({ description: 'Page number', example: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber({ allowNaN: false })
  page?: number;

  @ApiPropertyOptional({ description: 'Items per page', example: 10 })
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
    type: [SearchDto],
    example: [
      { "field": "planCd", "type": "string", "operator": "contains", "value": "" }
    ]
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SearchDto)
  search?: SearchDto[];

  @ApiPropertyOptional({ description: 'Sort by field' })
  @IsOptional()
  @IsString()
  sortBy?: string;

  @ApiPropertyOptional({ description: 'Sort order', enum: ['asc', 'desc'] })
  @IsOptional()
  @IsString()
  sortOrder?: 'asc' | 'desc';
}