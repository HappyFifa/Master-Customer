// src/features/master-customer/presentation/master-customer.module.ts
import { Module } from '@nestjs/common';
import { CustomerController } from './master-customer.controller';
import { PrismaService } from '../../../core/services/prisma.service';
import { CustomerService } from '../master-customer.service';
import { CustomerPagingUsecase } from '../domain/usecase/MasterCustomerPagingUsecase';
import { CustomerCreateUsecase } from '../domain/usecase/MasterCustomerCreateUsecase';
import { CustomerUpdateUsecase } from '../domain/usecase/MasterCustomerUpdateUsecase';
import { CustomerDeleteUsecase } from '../domain/usecase/MasterCustomerDeleteUsecase';
import { GetCustomerByIdUsecase } from '../domain/usecase/GetMasterCustomerByIdUsecase';
import { CustomerGetAllUsecase } from '../domain/usecase/MasterCustomerGetAllUsecase';
import { CustomerBulkCreateUsecase } from '../domain/usecase/MasterCustomerBulkCreateUsecase';
import { CustomerRepository } from '../data/MasterCustomerRepository';
import { CustomerPrismaDatasource } from '../data/datasource/MasterCustomerPrismaDatasource';

@Module({
  controllers: [CustomerController],
  providers: [
    PrismaService,
    CustomerService,
    CustomerPagingUsecase,
    CustomerCreateUsecase,
    CustomerUpdateUsecase,
    CustomerDeleteUsecase,
    GetCustomerByIdUsecase,
    CustomerGetAllUsecase,
    CustomerBulkCreateUsecase,
    {
      provide: 'ICustomerRepository',
      useClass: CustomerRepository,
    },
    CustomerRepository,
    CustomerPrismaDatasource,
  ],
  exports: [CustomerService],
})
export class CustomerModule {}
