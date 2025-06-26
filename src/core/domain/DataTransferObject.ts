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

// export interface DataRequest<T> {
//   search?: T[];
// }

export interface PagingRequest<T> {
    current_page: number;
    total_page: number;
    total_items: number;
    items_per_page: number;
    search?: T;
    orderBy?:"",
    orderAscending?: boolean;
}
