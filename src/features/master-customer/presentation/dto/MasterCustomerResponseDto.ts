// src/features/master-customer/presentation/dto/CustomerResponseDto.ts
import { Expose } from 'class-transformer';

export class CustomerResponseDto {
  @Expose()
  customerId: string;

  @Expose()
  companyId: string;

  @Expose()
  customerNm: string;

  @Expose()
  createdBy: string;

  @Expose()
  createdDt: Date;

  @Expose()
  changedBy: string;

  @Expose()
  changedDt: Date;
}
