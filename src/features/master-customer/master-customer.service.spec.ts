import { Test, TestingModule } from '@nestjs/testing';
import { CustomerService } from './master-customer.service';
import { CustomerPagingUsecase } from './domain/usecase/CustomerPagingUsecase';
import { CustomerCreateUsecase } from './domain/usecase/CustomerCreateUsecase';
import { GetCustomerByIdUsecase } from './domain/usecase/GetCustomerByIdUsecase';
import { CustomerUpdateUsecase } from './domain/usecase/CustomerUpdateUsecase';
import { CustomerDeleteUsecase } from './domain/usecase/CustomerDeleteUsecase';
import { CustomerGetAllUsecase } from './domain/usecase/CustomerGetAllUsecase';
import { CustomerBulkCreateUsecase } from './domain/usecase/CustomerBulkCreateUsecase';

describe('CustomerService', () => {
  let service: CustomerService;

  beforeEach(async () => {
    const mockPagingUsecase = { execute: jest.fn() };
    const mockCreateUsecase = { execute: jest.fn() };
    const mockGetByIdUsecase = { execute: jest.fn() };
    const mockUpdateUsecase = { execute: jest.fn() };
    const mockDeleteUsecase = { execute: jest.fn() };
    const mockGetAllUsecase = { execute: jest.fn() };
    const mockBulkCreateUsecase = { execute: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CustomerService,
        { provide: CustomerPagingUsecase, useValue: mockPagingUsecase },
        { provide: CustomerCreateUsecase, useValue: mockCreateUsecase },
        { provide: GetCustomerByIdUsecase, useValue: mockGetByIdUsecase },
        { provide: CustomerUpdateUsecase, useValue: mockUpdateUsecase },
        { provide: CustomerDeleteUsecase, useValue: mockDeleteUsecase },
        { provide: CustomerGetAllUsecase, useValue: mockGetAllUsecase },
        { provide: CustomerBulkCreateUsecase, useValue: mockBulkCreateUsecase },
      ],
    }).compile();

    service = module.get<CustomerService>(CustomerService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should have basic functionality', () => {
    expect(service.paging).toBeDefined();
    expect(service.create).toBeDefined();
    expect(service.getById).toBeDefined();
    expect(service.update).toBeDefined();
    expect(service.delete).toBeDefined();
    expect(service.downloadCustomerExcel).toBeDefined();
    expect(service.uploadCustomerExcel).toBeDefined();
  });
});
