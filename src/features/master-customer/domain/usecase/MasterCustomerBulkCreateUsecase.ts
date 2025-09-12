import { Injectable, Inject } from '@nestjs/common';
import { ICustomerRepository } from '@/features/master-customer/domain/repository/IMasterCustomerRepository';
import { CustomerEntity } from '@/features/master-customer/domain/entity/MasterCustomerEntity';
import { CustomerRequestDto } from '../../presentation/dto/MasterCustomerRequestDto';

export interface BulkCreateResult {
  success: number;
  failed: number;
  errors: Array<{
    row: number;
    error: string;
    data: CustomerRequestDto;
  }>;
  total: number;
}

@Injectable()
export class CustomerBulkCreateUsecase {
  constructor(
    @Inject('ICustomerRepository')
    private readonly customerRepository: ICustomerRepository,
  ) {}

  async execute(customersDto: CustomerRequestDto[]): Promise<BulkCreateResult> {
    const result: BulkCreateResult = {
      success: 0,
      failed: 0,
      errors: [],
      total: customersDto.length,
    };

    for (let i = 0; i < customersDto.length; i++) {
      const customerDto = customersDto[i];
      const rowNumber = i + 2; // +2 because row 1 is header, and i is 0-based

      try {
        // Validate DTO
        if (
          !customerDto.customerId ||
          !customerDto.companyId ||
          !customerDto.customerNm
        ) {
          throw new Error(
            'Required fields are missing: customerId, companyId, customerNm',
          );
        }

        // Create entity
        const customerEntity = new CustomerEntity(
          customerDto.customerId,
          customerDto.companyId,
          customerDto.customerNm,
          customerDto.createdBy || 'system',
          new Date(),
          customerDto.changedBy || 'system',
          new Date(),
        );

        // Check if customer already exists
        const existingCustomer = await this.customerRepository.findById(
          customerDto.customerId,
        );
        if (existingCustomer) {
          throw new Error(
            `Customer with ID ${customerDto.customerId} already exists`,
          );
        }

        // Create customer
        await this.customerRepository.create(customerEntity);
        result.success++;
      } catch (error) {
        result.failed++;
        result.errors.push({
          row: rowNumber,
          error: (error as Error).message || 'Unknown error',
          data: customerDto,
        });
      }
    }

    return result;
  }
}
