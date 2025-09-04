import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { ICustomerRepository } from '../repository/ICustomerRepository';
import { CustomerEntity } from '../entity/CustomerEntity';

@Injectable()
export class GetCustomerByIdUsecase {
  constructor(
    @Inject('ICustomerRepository')
    private readonly repository: ICustomerRepository,
  ) {}

  async execute(id: string): Promise<CustomerEntity> {
    const customer = await this.repository.findById(id);
    if (!customer) {
      throw new NotFoundException('Customer tidak ditemukan');
    }
    return customer;
  }
}
