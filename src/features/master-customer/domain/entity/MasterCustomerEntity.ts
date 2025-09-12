// Entity domain untuk fitur Customer
// File: src/features/customer/domain/entity/CustomerEntity.ts

export class CustomerEntity {
  constructor(
    public readonly customerId: string,
    public readonly companyId: string,
    public readonly customerNm: string,
    public readonly createdBy: string,
    public readonly createdDt: Date,
    public readonly changedBy: string,
    public readonly changedDt: Date,
  ) {}
}
