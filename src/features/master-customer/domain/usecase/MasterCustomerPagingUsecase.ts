import { Injectable, Inject } from '@nestjs/common';
import { ICustomerRepository } from '@/features/master-customer/domain/repository/IMasterCustomerRepository';
import {
  PagingDataResponse,
  PagingRequestDto,
} from '@/core/domain/DataTransferObject';
import { CustomerEntity } from '@/features/master-customer/domain/entity/MasterCustomerEntity';

@Injectable()
export class CustomerPagingUsecase {
  constructor(
    @Inject('ICustomerRepository')
    private readonly repository: ICustomerRepository,
  ) {}

  async execute(
    filters: PagingRequestDto,
  ): Promise<PagingDataResponse<CustomerEntity>> {
    console.info({ type: 'CustomerPagingUsecase', filters });
    return this.repository.findAll(filters);
  }
}
