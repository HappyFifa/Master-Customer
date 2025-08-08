// File: src/core/domain/DataTransferObject.ts
// This file defines the Data Transfer Objects (DTOs) used in the application.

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

import { IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class PagingRequest<T> {
    @IsNumber()
    @Min(1)
    current_page: number;

    @IsNumber()
    @Min(1)
    total_page: number;

    @IsNumber()
    @Min(0)
    total_items: number;

    @IsNumber()
    @Min(1)
    items_per_page: number;
    search?: T;

    @IsOptional()
    @IsString()
    quickSearch?: string;

    @IsOptional()
    @IsString()
    orderBy?: string;

    @IsOptional()
    orderAscending?: boolean;
}