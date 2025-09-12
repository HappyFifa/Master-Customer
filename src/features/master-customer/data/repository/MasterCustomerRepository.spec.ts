/* eslint-disable @typescript-eslint/unbound-method */

import { Test, TestingModule } from '@nestjs/testing';
import { CustomerRepository } from '../MasterCustomerRepository';
import { CustomerPrismaDatasource } from '../datasource/MasterCustomerPrismaDatasource';
import { CustomerEntity } from '../../domain/entity/MasterCustomerEntity';
import {
  PagingRequestDto,
  PagingDataResponse,
} from '../../../../core/domain/DataTransferObject';

describe('CustomerRepository', () => {
  let repository: CustomerRepository;
  let datasource: jest.Mocked<CustomerPrismaDatasource>;

  // Mock CustomerEntity for testing - using correct 7 parameters
  const mockCustomerEntity = new CustomerEntity(
    'CUST001',
    'COMP001',
    'PT. Customer Test Indonesia',
    'admin',
    new Date('2023-01-01'),
    'admin',
    new Date('2023-01-01'),
  );

  // Mock another customer entity
  const mockCustomerEntity2 = new CustomerEntity(
    'CUST002',
    'COMP001',
    'PT. Customer Test 2',
    'admin',
    new Date('2023-01-02'),
    'admin',
    new Date('2023-01-02'),
  );

  // Mock PagingDataResponse with correct structure
  const mockPagingResponse: PagingDataResponse<CustomerEntity> = {
    data: [mockCustomerEntity, mockCustomerEntity2],
    currentPage: 1,
    totalItems: 2,
    totalPages: 1,
  };

  beforeEach(async () => {
    const mockDatasource = {
      findAll: jest.fn(),
      findById: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CustomerRepository,
        {
          provide: CustomerPrismaDatasource,
          useValue: mockDatasource,
        },
      ],
    }).compile();

    repository = module.get<CustomerRepository>(CustomerRepository);
    datasource = module.get(CustomerPrismaDatasource);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('findAll', () => {
    it('should return paginated customers successfully', async () => {
      const filters: PagingRequestDto = {
        page: 1,
        limit: 10,
      };

      datasource.findAll.mockResolvedValue(mockPagingResponse);

      const result = await repository.findAll(filters);

      expect(datasource.findAll).toHaveBeenCalledWith(filters);
      expect(result).toEqual(mockPagingResponse);
      expect(result.data).toHaveLength(2);
      expect(result.currentPage).toBe(1);
      expect(result.totalItems).toBe(2);
      expect(result.totalPages).toBe(1);
    });

    it('should return empty result when no customers found', async () => {
      const filters: PagingRequestDto = {
        page: 1,
        limit: 10,
      };

      const emptyPagingResponse: PagingDataResponse<CustomerEntity> = {
        data: [],
        currentPage: 1,
        totalItems: 0,
        totalPages: 0,
      };

      datasource.findAll.mockResolvedValue(emptyPagingResponse);

      const result = await repository.findAll(filters);

      expect(datasource.findAll).toHaveBeenCalledWith(filters);
      expect(result.data).toHaveLength(0);
      expect(result.totalItems).toBe(0);
    });

    it('should handle filters with quickSearch', async () => {
      const filters: PagingRequestDto = {
        page: 1,
        limit: 10,
        quickSearch: 'Test',
      };

      datasource.findAll.mockResolvedValue(mockPagingResponse);

      const result = await repository.findAll(filters);

      expect(datasource.findAll).toHaveBeenCalledWith(filters);
      expect(result).toEqual(mockPagingResponse);
    });

    it('should handle filters with search criteria', async () => {
      const filters: PagingRequestDto = {
        page: 1,
        limit: 10,
        search: [
          {
            field: 'customerNm',
            type: 'string',
            operator: 'contains',
            value: 'Test',
          },
        ],
      };

      datasource.findAll.mockResolvedValue(mockPagingResponse);

      const result = await repository.findAll(filters);

      expect(datasource.findAll).toHaveBeenCalledWith(filters);
      expect(result).toEqual(mockPagingResponse);
    });

    it('should handle filters with sort criteria', async () => {
      const filters: PagingRequestDto = {
        page: 1,
        limit: 10,
        sort: [
          {
            field: 'customerNm',
            direction: 'asc',
          },
        ],
      };

      datasource.findAll.mockResolvedValue(mockPagingResponse);

      const result = await repository.findAll(filters);

      expect(datasource.findAll).toHaveBeenCalledWith(filters);
      expect(result).toEqual(mockPagingResponse);
    });

    it('should handle datasource error', async () => {
      const filters: PagingRequestDto = {
        page: 1,
        limit: 10,
      };

      const errorMessage = 'Database connection failed';
      datasource.findAll.mockRejectedValue(new Error(errorMessage));

      await expect(repository.findAll(filters)).rejects.toThrow(errorMessage);
      expect(datasource.findAll).toHaveBeenCalledWith(filters);
    });
  });

  describe('findById', () => {
    it('should return customer when found', async () => {
      const customerId = 'CUST001';
      datasource.findById.mockResolvedValue(mockCustomerEntity);

      const result = await repository.findById(customerId);

      expect(datasource.findById).toHaveBeenCalledWith(customerId);
      expect(result).toEqual(mockCustomerEntity);
      expect(result?.customerId).toBe(customerId);
    });

    it('should return null when customer not found', async () => {
      const customerId = 'NONEXISTENT';
      datasource.findById.mockResolvedValue(null);

      const result = await repository.findById(customerId);

      expect(datasource.findById).toHaveBeenCalledWith(customerId);
      expect(result).toBeNull();
    });

    it('should handle invalid customer ID format', async () => {
      const invalidId = '';
      datasource.findById.mockRejectedValue(new Error('Invalid ID format'));

      await expect(repository.findById(invalidId)).rejects.toThrow(
        'Invalid ID format',
      );
      expect(datasource.findById).toHaveBeenCalledWith(invalidId);
    });

    it('should handle database errors', async () => {
      const customerId = 'CUST001';
      datasource.findById.mockRejectedValue(
        new Error('Database connection failed'),
      );

      await expect(repository.findById(customerId)).rejects.toThrow(
        'Database connection failed',
      );
      expect(datasource.findById).toHaveBeenCalledWith(customerId);
    });
  });

  describe('create', () => {
    it('should create customer successfully', async () => {
      const newCustomerEntity = new CustomerEntity(
        'CUST003',
        'COMP001',
        'New Customer',
        'admin',
        new Date(),
        'admin',
        new Date(),
      );

      datasource.create.mockResolvedValue(newCustomerEntity);

      const result = await repository.create(newCustomerEntity);

      expect(datasource.create).toHaveBeenCalledWith(newCustomerEntity);
      expect(result).toEqual(newCustomerEntity);
      expect(result.customerId).toBe(newCustomerEntity.customerId);
      expect(result.customerNm).toBe(newCustomerEntity.customerNm);
    });

    it('should handle duplicate customer ID', async () => {
      const duplicateEntity = new CustomerEntity(
        'CUST001', // existing ID
        'COMP001',
        'Duplicate Customer',
        'admin',
        new Date(),
        'admin',
        new Date(),
      );

      datasource.create.mockRejectedValue(
        new Error('Customer ID already exists'),
      );

      await expect(repository.create(duplicateEntity)).rejects.toThrow(
        'Customer ID already exists',
      );
      expect(datasource.create).toHaveBeenCalledWith(duplicateEntity);
    });

    it('should handle invalid customer entity', async () => {
      const invalidEntity = new CustomerEntity(
        '',
        '',
        '',
        'admin',
        new Date(),
        'admin',
        new Date(),
      );

      datasource.create.mockRejectedValue(new Error('Invalid customer data'));

      await expect(repository.create(invalidEntity)).rejects.toThrow(
        'Invalid customer data',
      );
      expect(datasource.create).toHaveBeenCalledWith(invalidEntity);
    });

    it('should handle database connection errors', async () => {
      const newCustomerEntity = new CustomerEntity(
        'CUST003',
        'COMP001',
        'New Customer',
        'admin',
        new Date(),
        'admin',
        new Date(),
      );

      datasource.create.mockRejectedValue(
        new Error('Database connection failed'),
      );

      await expect(repository.create(newCustomerEntity)).rejects.toThrow(
        'Database connection failed',
      );
      expect(datasource.create).toHaveBeenCalledWith(newCustomerEntity);
    });
  });

  describe('update', () => {
    it('should update customer successfully', async () => {
      const updatedEntity = new CustomerEntity(
        'CUST001',
        'COMP001',
        'Updated Customer Name',
        'admin',
        new Date('2023-01-01'),
        'admin',
        new Date(),
      );

      datasource.update.mockResolvedValue(updatedEntity);

      const result = await repository.update(updatedEntity);

      expect(datasource.update).toHaveBeenCalledWith(updatedEntity);
      expect(result).toEqual(updatedEntity);
      expect(result.customerNm).toBe('Updated Customer Name');
    });

    it('should handle update of non-existent customer', async () => {
      const nonExistentEntity = new CustomerEntity(
        'NONEXISTENT',
        'COMP001',
        'Updated Name',
        'admin',
        new Date('2023-01-01'),
        'admin',
        new Date(),
      );

      datasource.update.mockRejectedValue(
        new Error('Customer tidak ditemukan'),
      );

      await expect(repository.update(nonExistentEntity)).rejects.toThrow(
        'Customer tidak ditemukan',
      );
      expect(datasource.update).toHaveBeenCalledWith(nonExistentEntity);
    });

    it('should handle invalid update data', async () => {
      const invalidEntity = new CustomerEntity(
        'CUST001',
        'COMP001',
        '', // empty name
        'admin',
        new Date('2023-01-01'),
        'admin',
        new Date(),
      );

      datasource.update.mockRejectedValue(new Error('Invalid customer data'));

      await expect(repository.update(invalidEntity)).rejects.toThrow(
        'Invalid customer data',
      );
      expect(datasource.update).toHaveBeenCalledWith(invalidEntity);
    });

    it('should handle database errors during update', async () => {
      const updatedEntity = new CustomerEntity(
        'CUST001',
        'COMP001',
        'Updated Customer Name',
        'admin',
        new Date('2023-01-01'),
        'admin',
        new Date(),
      );

      datasource.update.mockRejectedValue(
        new Error('Database connection failed'),
      );

      await expect(repository.update(updatedEntity)).rejects.toThrow(
        'Database connection failed',
      );
      expect(datasource.update).toHaveBeenCalledWith(updatedEntity);
    });
  });

  describe('delete', () => {
    it('should delete customer successfully', async () => {
      const customerId = 'CUST001';
      datasource.delete.mockResolvedValue(undefined);

      await repository.delete(customerId);

      expect(datasource.delete).toHaveBeenCalledWith(customerId);
    });

    it('should handle delete of non-existent customer', async () => {
      const customerId = 'NONEXISTENT';
      datasource.delete.mockRejectedValue(
        new Error('Customer tidak ditemukan'),
      );

      await expect(repository.delete(customerId)).rejects.toThrow(
        'Customer tidak ditemukan',
      );
      expect(datasource.delete).toHaveBeenCalledWith(customerId);
    });

    it('should handle invalid customer ID', async () => {
      const invalidId = '';
      datasource.delete.mockRejectedValue(new Error('Invalid ID format'));

      await expect(repository.delete(invalidId)).rejects.toThrow(
        'Invalid ID format',
      );
      expect(datasource.delete).toHaveBeenCalledWith(invalidId);
    });

    it('should handle database errors during delete', async () => {
      const customerId = 'CUST001';
      datasource.delete.mockRejectedValue(
        new Error('Database connection failed'),
      );

      await expect(repository.delete(customerId)).rejects.toThrow(
        'Database connection failed',
      );
      expect(datasource.delete).toHaveBeenCalledWith(customerId);
    });

    it('should handle foreign key constraint errors', async () => {
      const customerId = 'CUST001';
      datasource.delete.mockRejectedValue(
        new Error('Cannot delete customer with active references'),
      );

      await expect(repository.delete(customerId)).rejects.toThrow(
        'Cannot delete customer with active references',
      );
      expect(datasource.delete).toHaveBeenCalledWith(customerId);
    });
  });

  describe('error handling and edge cases', () => {
    it('should propagate datasource errors correctly', async () => {
      const filters: PagingRequestDto = { page: 1, limit: 10 };
      const customError = new Error('Custom datasource error');
      datasource.findAll.mockRejectedValue(customError);

      await expect(repository.findAll(filters)).rejects.toThrow(
        'Custom datasource error',
      );
    });

    it('should handle network timeout errors', async () => {
      const customerId = 'CUST001';
      const timeoutError = new Error('Network timeout');
      datasource.findById.mockRejectedValue(timeoutError);

      await expect(repository.findById(customerId)).rejects.toThrow(
        'Network timeout',
      );
    });

    it('should handle validation errors on create', async () => {
      const invalidEntity = new CustomerEntity(
        'INVALID',
        'COMP001',
        'Test',
        'admin',
        new Date(),
        'admin',
        new Date(),
      );

      const validationError = new Error(
        'Validation failed: customerNm is required',
      );
      datasource.create.mockRejectedValue(validationError);

      await expect(repository.create(invalidEntity)).rejects.toThrow(
        'Validation failed: customerNm is required',
      );
    });

    it('should handle concurrent modification errors', async () => {
      const entity = new CustomerEntity(
        'CUST001',
        'COMP001',
        'Updated Name',
        'admin',
        new Date('2023-01-01'),
        'admin',
        new Date(),
      );

      const concurrencyError = new Error('Record was modified by another user');
      datasource.update.mockRejectedValue(concurrencyError);

      await expect(repository.update(entity)).rejects.toThrow(
        'Record was modified by another user',
      );
    });
  });

  describe('integration scenarios', () => {
    it('should handle complex search filters', async () => {
      const complexFilters: PagingRequestDto = {
        page: 2,
        limit: 5,
        quickSearch: 'PT',
        search: [
          {
            field: 'customerNm',
            type: 'string',
            operator: 'contains',
            value: 'Indonesia',
          },
          {
            field: 'companyId',
            type: 'string',
            operator: 'equals',
            value: 'COMP001',
          },
        ],
        sort: [
          {
            field: 'customerNm',
            direction: 'asc',
          },
          {
            field: 'createdDt',
            direction: 'desc',
          },
        ],
      };

      datasource.findAll.mockResolvedValue(mockPagingResponse);

      const result = await repository.findAll(complexFilters);

      expect(datasource.findAll).toHaveBeenCalledWith(complexFilters);
      expect(result).toEqual(mockPagingResponse);
    });

    it('should handle large page numbers', async () => {
      const largePageFilters: PagingRequestDto = {
        page: 1000,
        limit: 50,
      };

      const emptyResult: PagingDataResponse<CustomerEntity> = {
        data: [],
        currentPage: 1000,
        totalItems: 0,
        totalPages: 0,
      };

      datasource.findAll.mockResolvedValue(emptyResult);

      const result = await repository.findAll(largePageFilters);

      expect(result.data).toHaveLength(0);
      expect(result.currentPage).toBe(1000);
    });

    it('should handle maximum entity properties', async () => {
      const maxLengthEntity = new CustomerEntity(
        'A'.repeat(50), // Assuming max length
        'COMP001',
        'Very Long Customer Name That Might Exceed Normal Limits',
        'admin_with_long_name',
        new Date(),
        'admin_with_long_name',
        new Date(),
      );

      datasource.create.mockResolvedValue(maxLengthEntity);

      const result = await repository.create(maxLengthEntity);

      expect(result).toEqual(maxLengthEntity);
    });
  });
});
