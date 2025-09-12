// src/features/customer/domain/repository/ICustomerRepository.ts

import { CustomerEntity } from '../entity/MasterCustomerEntity';
import {
  PagingDataResponse,
  PagingRequestDto,
} from 'src/core/domain/DataTransferObject';

export interface ICustomerRepository {
  findAll(
    filters: PagingRequestDto,
  ): Promise<PagingDataResponse<CustomerEntity>>;
  findById(id: string): Promise<CustomerEntity | null>;
  create(entity: CustomerEntity): Promise<CustomerEntity>;
  update(entity: CustomerEntity): Promise<CustomerEntity>;
  delete(id: string): Promise<void>;
}
