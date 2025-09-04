import { Injectable, Inject } from '@nestjs/common';
import { ICustomerRepository } from '../repository/ICustomerRepository';
import { CustomerEntity } from '../entity/CustomerEntity';

@Injectable()
export class CustomerUpdateUsecase {
  constructor(
    @Inject('ICustomerRepository')
    private readonly repository: ICustomerRepository,
  ) {}

  async execute(data: CustomerEntity): Promise<CustomerEntity> {
    return this.repository.update(data);
  }
}
