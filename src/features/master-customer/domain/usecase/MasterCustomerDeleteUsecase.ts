import { Injectable, Inject } from '@nestjs/common';
import { ICustomerRepository } from '../repository/IMasterCustomerRepository';

@Injectable()
export class CustomerDeleteUsecase {
  constructor(
    @Inject('ICustomerRepository')
    private readonly repository: ICustomerRepository,
  ) {}

  async execute(id: string): Promise<void> {
    return this.repository.delete(id);
  }
}
