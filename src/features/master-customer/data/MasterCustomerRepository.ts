// src/features/customer/data/CustomerRepository.ts

import { Inject, Injectable } from '@nestjs/common';
import { ICustomerRepository } from '../domain/repository/IMasterCustomerRepository';
import { CustomerEntity } from '../domain/entity/MasterCustomerEntity';
import { CustomerPrismaDatasource } from './datasource/MasterCustomerPrismaDatasource';
import { PagingRequestDto } from '@/core/domain/DataTransferObject';

@Injectable()
export class CustomerRepository implements ICustomerRepository {
  constructor(
    @Inject(CustomerPrismaDatasource)
    private readonly datasource: CustomerPrismaDatasource,
  ) {}

  findAll(filters: PagingRequestDto) {
    console.info({ type: 'REPOSITORY', filters });
    return this.datasource.findAll(filters);
  }

  findById(id: string): Promise<CustomerEntity | null> {
    return this.datasource.findById(id);
  }

  create(entity: CustomerEntity): Promise<CustomerEntity> {
    return this.datasource.create(entity);
  }

  update(entity: CustomerEntity): Promise<CustomerEntity> {
    return this.datasource.update(entity);
  }

  delete(id: string): Promise<void> {
    return this.datasource.delete(id);
  }
}
