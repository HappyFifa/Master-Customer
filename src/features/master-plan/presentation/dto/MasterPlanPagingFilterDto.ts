


import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsNumber, IsBoolean, ValidateIf } from 'class-validator';
import { Type } from 'class-transformer';

export class MasterPlanPagingFilterDto {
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
  @ApiPropertyOptional({ description: 'Search keyword' })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ description: 'Sort by field' })
  @IsOptional()
  @IsString()
  sortBy?: string;

  @ApiPropertyOptional({ description: 'Sort order', enum: ['asc', 'desc'] })
  @IsOptional()
  @IsString()
  sortOrder?: 'asc' | 'desc';

  @ApiPropertyOptional({ description: 'Comma separated fields to select' })
  @IsOptional()
  @IsString()
  fields?: string;
  @ApiPropertyOptional({ description: 'Filter by plan code (exact match)' })
  @IsOptional()
  @IsString()
  planCd?: string;
  @ApiPropertyOptional({ description: 'Filter by plan name (contains, case-insensitive)' })
  @IsOptional()
  @IsString()
  planNm?: string;

  @ApiPropertyOptional({ description: 'Filter by description (contains, case-insensitive)' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ description: 'Filter by price (exact match)' })
  @IsOptional()
  @ValidateIf((o) => o.price !== undefined && o.price !== null && o.price !== '')
  @Type(() => Number)
  @IsNumber({ allowNaN: false })
  price?: number;

  @ApiPropertyOptional({ description: 'Filter by isTrial (true/false)' })
  @IsOptional()
  @ValidateIf((o) => o.isTrial !== undefined && o.isTrial !== null && o.isTrial !== '')
  @Type(() => Boolean)
  @IsBoolean()
  isTrial?: boolean;

  @ApiPropertyOptional({ description: 'Filter by isActive (true/false)' })
  @IsOptional()
  @ValidateIf((o) => o.isActive !== undefined && o.isActive !== null && o.isActive !== '')
  @Type(() => Boolean)
  @IsBoolean()
  isActive?: boolean;
}
