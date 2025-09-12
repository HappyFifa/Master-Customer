import { Injectable, Inject } from '@nestjs/common';
import { ICustomerRepository } from '@/features/master-customer/domain/repository/IMasterCustomerRepository';
import { CustomerEntity } from '@/features/master-customer/domain/entity/MasterCustomerEntity';
import { PagingRequestDto } from 'src/core/domain/DataTransferObject';

export interface CustomerFilterOptions {
  search?: string;
  startDate?: string;
  endDate?: string;
}

@Injectable()
export class CustomerGetAllUsecase {
  constructor(
    @Inject('ICustomerRepository')
    private readonly customerRepository: ICustomerRepository,
  ) {}

  async execute(
    filterOptions: CustomerFilterOptions,
  ): Promise<CustomerEntity[]> {
    const filters: PagingRequestDto = {
      page: 1,
      limit: 999999, // Get all records for export
    };

    if (filterOptions.search) {
      filters.quickSearch = filterOptions.search;
    }

    // Add date filtering if needed
    if (filterOptions.startDate || filterOptions.endDate) {
      filters.search = filters.search || [];

      if (filterOptions.startDate) {
        (filters.search as any[]).push({
          field: 'createdDt',
          type: 'date',
          operator: 'gte',
          value: filterOptions.startDate,
        });
      }

      if (filterOptions.endDate) {
        (filters.search as any[]).push({
          field: 'createdDt',
          type: 'date',
          operator: 'lte',
          value: filterOptions.endDate,
        });
      }
    }

    const result = await this.customerRepository.findAll(filters);
    return result.data;
  }
}
