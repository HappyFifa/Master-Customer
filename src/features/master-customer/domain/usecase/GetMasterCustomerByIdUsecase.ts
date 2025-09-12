import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { ICustomerRepository } from '../repository/IMasterCustomerRepository';
import { CustomerEntity } from '../entity/MasterCustomerEntity';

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
