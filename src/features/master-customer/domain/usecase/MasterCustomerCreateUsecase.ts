import { Injectable, Inject } from '@nestjs/common';
import { ICustomerRepository } from '../repository/IMasterCustomerRepository';
import { CustomerEntity } from '../entity/MasterCustomerEntity';

@Injectable()
export class CustomerCreateUsecase {
  constructor(
    @Inject('ICustomerRepository')
    private readonly repository: ICustomerRepository,
  ) {}

  async execute(data: CustomerEntity): Promise<CustomerEntity> {
    return this.repository.create(data);
  }
}
