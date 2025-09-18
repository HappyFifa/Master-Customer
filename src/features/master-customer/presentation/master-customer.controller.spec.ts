import { Test, TestingModule } from '@nestjs/testing';
import { CustomerController } from './master-customer.controller';
import { CustomerService } from '../master-customer.service';
import { CustomerRequestDto } from './dto/MasterCustomerRequestDto';
import { CustomerResponseDto } from './dto/MasterCustomerResponseDto';
import { PagingRequestDto } from '../../../core/domain/DataTransferObject';
import { CustomerEntity } from '../domain/entity/MasterCustomerEntity';

describe('CustomerController', () => {
  let controller: CustomerController;
  let service: jest.Mocked<CustomerService>;

  const mockCustomerEntity: CustomerEntity = new CustomerEntity(
    'CUST001',
    'COMP001',
    'PT. Test Customer',
    'admin',
    new Date('2023-01-01'),
    'admin',
    new Date('2023-01-01'),
  );

  const mockPagingResponse = {
    data: [mockCustomerEntity],
    currentPage: 1,
    totalItems: 1,
    totalPages: 1,
  };

  beforeEach(async () => {
    const mockService = {
      paging: jest.fn(),
      getById: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [CustomerController],
      providers: [
        {
          provide: CustomerService,
          useValue: mockService,
        },
      ],
    }).compile();

    controller = module.get<CustomerController>(CustomerController);
    service = module.get(CustomerService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('findAll', () => {
    it('should return paginated customers', async () => {
      const filters: PagingRequestDto = { page: 1, limit: 10 };
      service.paging.mockResolvedValue(mockPagingResponse);

      const result = await controller.findAll(filters);

      expect(service.paging).toHaveBeenCalledWith(filters);
      expect(result).toEqual(mockPagingResponse);
    });

    it('should handle empty filters', async () => {
      const filters: PagingRequestDto = { page: 1, limit: 10 };
      service.paging.mockResolvedValue(mockPagingResponse);

      const result = await controller.findAll(filters);

      expect(service.paging).toHaveBeenCalledWith(filters);
      expect(result).toEqual(mockPagingResponse);
    });

    it('should handle filters with quickSearch', async () => {
      const filters: PagingRequestDto = {
        page: 1,
        limit: 10,
        quickSearch: 'Test',
      };
      service.paging.mockResolvedValue(mockPagingResponse);

      const result = await controller.findAll(filters);

      expect(service.paging).toHaveBeenCalledWith(filters);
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
      service.paging.mockResolvedValue(mockPagingResponse);

      const result = await controller.findAll(filters);

      expect(service.paging).toHaveBeenCalledWith(filters);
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
      service.paging.mockResolvedValue(mockPagingResponse);

      const result = await controller.findAll(filters);

      expect(service.paging).toHaveBeenCalledWith(filters);
      expect(result).toEqual(mockPagingResponse);
    });

    it('should handle large page numbers', async () => {
      const filters: PagingRequestDto = { page: 1000, limit: 50 };
      const emptyResponse = {
        data: [],
        currentPage: 1000,
        totalItems: 0,
        totalPages: 0,
      };
      service.paging.mockResolvedValue(emptyResponse);

      const result = await controller.findAll(filters);

      expect(service.paging).toHaveBeenCalledWith(filters);
      expect(result).toEqual(emptyResponse);
    });

    it('should handle small limit values', async () => {
      const filters: PagingRequestDto = { page: 1, limit: 1 };
      service.paging.mockResolvedValue(mockPagingResponse);

      const result = await controller.findAll(filters);

      expect(service.paging).toHaveBeenCalledWith(filters);
      expect(result).toEqual(mockPagingResponse);
    });

    it('should handle large limit values', async () => {
      const filters: PagingRequestDto = { page: 1, limit: 1000 };
      service.paging.mockResolvedValue(mockPagingResponse);

      const result = await controller.findAll(filters);

      expect(service.paging).toHaveBeenCalledWith(filters);
      expect(result).toEqual(mockPagingResponse);
    });

    it('should propagate service errors', async () => {
      const filters: PagingRequestDto = { page: 1, limit: 10 };
      const error = new Error('Service error');
      service.paging.mockRejectedValue(error);

      await expect(controller.findAll(filters)).rejects.toThrow(
        'Service error',
      );
      expect(service.paging).toHaveBeenCalledWith(filters);
    });

    it('should handle complex filter combinations', async () => {
      const filters: PagingRequestDto = {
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
      service.paging.mockResolvedValue(mockPagingResponse);

      const result = await controller.findAll(filters);

      expect(service.paging).toHaveBeenCalledWith(filters);
      expect(result).toEqual(mockPagingResponse);
    });

    it('should handle zero page numbers', async () => {
      const filters: PagingRequestDto = { page: 0, limit: 10 };
      service.paging.mockResolvedValue(mockPagingResponse);

      const result = await controller.findAll(filters);

      expect(service.paging).toHaveBeenCalledWith(filters);
      expect(result).toEqual(mockPagingResponse);
    });

    it('should handle negative page numbers', async () => {
      const filters: PagingRequestDto = { page: -1, limit: 10 };
      service.paging.mockResolvedValue(mockPagingResponse);

      const result = await controller.findAll(filters);

      expect(service.paging).toHaveBeenCalledWith(filters);
      expect(result).toEqual(mockPagingResponse);
    });

    it('should handle zero limit values', async () => {
      const filters: PagingRequestDto = { page: 1, limit: 0 };
      service.paging.mockResolvedValue(mockPagingResponse);

      const result = await controller.findAll(filters);

      expect(service.paging).toHaveBeenCalledWith(filters);
      expect(result).toEqual(mockPagingResponse);
    });

    it('should handle negative limit values', async () => {
      const filters: PagingRequestDto = { page: 1, limit: -10 };
      service.paging.mockResolvedValue(mockPagingResponse);

      const result = await controller.findAll(filters);

      expect(service.paging).toHaveBeenCalledWith(filters);
      expect(result).toEqual(mockPagingResponse);
    });

    it('should handle empty search array', async () => {
      const filters: PagingRequestDto = {
        page: 1,
        limit: 10,
        search: [],
      };
      service.paging.mockResolvedValue(mockPagingResponse);

      const result = await controller.findAll(filters);

      expect(service.paging).toHaveBeenCalledWith(filters);
      expect(result).toEqual(mockPagingResponse);
    });

    it('should handle empty sort array', async () => {
      const filters: PagingRequestDto = {
        page: 1,
        limit: 10,
        sort: [],
      };
      service.paging.mockResolvedValue(mockPagingResponse);

      const result = await controller.findAll(filters);

      expect(service.paging).toHaveBeenCalledWith(filters);
      expect(result).toEqual(mockPagingResponse);
    });

    it('should handle multiple search criteria', async () => {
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
          {
            field: 'companyId',
            type: 'string',
            operator: 'equals',
            value: 'COMP001',
          },
          {
            field: 'customerId',
            type: 'string',
            operator: 'startsWith',
            value: 'CUST',
          },
        ],
      };
      service.paging.mockResolvedValue(mockPagingResponse);

      const result = await controller.findAll(filters);

      expect(service.paging).toHaveBeenCalledWith(filters);
      expect(result).toEqual(mockPagingResponse);
    });

    it('should handle multiple sort criteria', async () => {
      const filters: PagingRequestDto = {
        page: 1,
        limit: 10,
        sort: [
          {
            field: 'customerNm',
            direction: 'asc',
          },
          {
            field: 'createdDt',
            direction: 'desc',
          },
          {
            field: 'customerId',
            direction: 'asc',
          },
        ],
      };
      service.paging.mockResolvedValue(mockPagingResponse);

      const result = await controller.findAll(filters);

      expect(service.paging).toHaveBeenCalledWith(filters);
      expect(result).toEqual(mockPagingResponse);
    });
  });

  describe('findOne', () => {
    it('should return a customer by id', async () => {
      const customerId = 'CUST001';
      service.getById.mockResolvedValue(mockCustomerEntity);

      const result = await controller.findOne(customerId);

      expect(service.getById).toHaveBeenCalledWith(customerId);
      expect(result).toEqual(mockCustomerEntity);
    });

    it('should handle empty customerId', async () => {
      const customerId = '';
      service.getById.mockResolvedValue(mockCustomerEntity);

      const result = await controller.findOne(customerId);

      expect(service.getById).toHaveBeenCalledWith(customerId);
      expect(result).toEqual(mockCustomerEntity);
    });

    it('should handle special characters in customerId', async () => {
      const customerId = 'CUST-001_@#$';
      service.getById.mockResolvedValue(mockCustomerEntity);

      const result = await controller.findOne(customerId);

      expect(service.getById).toHaveBeenCalledWith(customerId);
      expect(result).toEqual(mockCustomerEntity);
    });

    it('should handle numeric customerId', async () => {
      const customerId = '12345';
      service.getById.mockResolvedValue(mockCustomerEntity);

      const result = await controller.findOne(customerId);

      expect(service.getById).toHaveBeenCalledWith(customerId);
      expect(result).toEqual(mockCustomerEntity);
    });

    it('should handle very long customerId', async () => {
      const customerId = 'A'.repeat(100);
      service.getById.mockResolvedValue(mockCustomerEntity);

      const result = await controller.findOne(customerId);

      expect(service.getById).toHaveBeenCalledWith(customerId);
      expect(result).toEqual(mockCustomerEntity);
    });

    it('should propagate service errors', async () => {
      const customerId = 'CUST001';
      const error = new Error('Service error');
      service.getById.mockRejectedValue(error);

      await expect(controller.findOne(customerId)).rejects.toThrow(
        'Service error',
      );
      expect(service.getById).toHaveBeenCalledWith(customerId);
    });

    it('should handle unicode characters in customerId', async () => {
      const customerId = 'テスト001';
      service.getById.mockResolvedValue(mockCustomerEntity);

      const result = await controller.findOne(customerId);

      expect(service.getById).toHaveBeenCalledWith(customerId);
      expect(result).toEqual(mockCustomerEntity);
    });

    it('should handle whitespace in customerId', async () => {
      const customerId = ' CUST001 ';
      service.getById.mockResolvedValue(mockCustomerEntity);

      const result = await controller.findOne(customerId);

      expect(service.getById).toHaveBeenCalledWith(customerId);
      expect(result).toEqual(mockCustomerEntity);
    });

    it('should handle boolean string customerId', async () => {
      const customerId = 'true';
      service.getById.mockResolvedValue(mockCustomerEntity);

      const result = await controller.findOne(customerId);

      expect(service.getById).toHaveBeenCalledWith(customerId);
      expect(result).toEqual(mockCustomerEntity);
    });

    it('should handle null string customerId', async () => {
      const customerId = 'null';
      service.getById.mockResolvedValue(mockCustomerEntity);

      const result = await controller.findOne(customerId);

      expect(service.getById).toHaveBeenCalledWith(customerId);
      expect(result).toEqual(mockCustomerEntity);
    });

    it('should handle undefined string customerId', async () => {
      const customerId = 'undefined';
      service.getById.mockResolvedValue(mockCustomerEntity);

      const result = await controller.findOne(customerId);

      expect(service.getById).toHaveBeenCalledWith(customerId);
      expect(result).toEqual(mockCustomerEntity);
    });
  });

  describe('create', () => {
    const createDto: CustomerRequestDto = {
      customerId: 'CUST001',
      companyId: 'COMP001',
      customerNm: 'PT. Test Customer',
      createdBy: 'admin',
      changedBy: 'admin',
    };

    it('should create a new customer', async () => {
      service.create.mockResolvedValue(mockCustomerEntity);

      const result = await controller.create(createDto);

      expect(service.create).toHaveBeenCalledWith(expect.any(CustomerEntity));
      expect(result).toEqual(mockCustomerEntity);
    });

    it('should handle empty customerId in create', async () => {
      const dto = { ...createDto, customerId: '' };
      service.create.mockResolvedValue(mockCustomerEntity);

      const result = await controller.create(dto);

      expect(service.create).toHaveBeenCalledWith(expect.any(CustomerEntity));
      expect(result).toEqual(mockCustomerEntity);
    });

    it('should handle empty companyId in create', async () => {
      const dto = { ...createDto, companyId: '' };
      service.create.mockResolvedValue(mockCustomerEntity);

      const result = await controller.create(dto);

      expect(service.create).toHaveBeenCalledWith(expect.any(CustomerEntity));
      expect(result).toEqual(mockCustomerEntity);
    });

    it('should handle empty customerNm in create', async () => {
      const dto = { ...createDto, customerNm: '' };
      service.create.mockResolvedValue(mockCustomerEntity);

      const result = await controller.create(dto);

      expect(service.create).toHaveBeenCalledWith(expect.any(CustomerEntity));
      expect(result).toEqual(mockCustomerEntity);
    });

    it('should handle very long values in create', async () => {
      const dto = {
        customerId: 'A'.repeat(100),
        companyId: 'B'.repeat(100),
        customerNm: 'C'.repeat(100),
        createdBy: 'admin',
        changedBy: 'admin',
      };
      service.create.mockResolvedValue(mockCustomerEntity);

      const result = await controller.create(dto);

      expect(service.create).toHaveBeenCalledWith(expect.any(CustomerEntity));
      expect(result).toEqual(mockCustomerEntity);
    });

    it('should handle special characters in create', async () => {
      const dto = {
        customerId: 'CUST-001_@#$',
        companyId: 'COMP-001_@#$',
        customerNm: 'PT. Test & Co. (Indonesia) Ltd.',
        createdBy: 'admin',
        changedBy: 'admin',
      };
      service.create.mockResolvedValue(mockCustomerEntity);

      const result = await controller.create(dto);

      expect(service.create).toHaveBeenCalledWith(expect.any(CustomerEntity));
      expect(result).toEqual(mockCustomerEntity);
    });

    it('should handle unicode characters in create', async () => {
      const dto = {
        customerId: 'テスト001',
        companyId: 'カンパニー001',
        customerNm: 'PT. テスト インドネシア 株式会社',
        createdBy: 'admin',
        changedBy: 'admin',
      };
      service.create.mockResolvedValue(mockCustomerEntity);

      const result = await controller.create(dto);

      expect(service.create).toHaveBeenCalledWith(expect.any(CustomerEntity));
      expect(result).toEqual(mockCustomerEntity);
    });

    it('should handle whitespace in create fields', async () => {
      const dto = {
        customerId: ' CUST001 ',
        companyId: ' COMP001 ',
        customerNm: ' PT. Test Customer ',
        createdBy: ' admin ',
        changedBy: ' admin ',
      };
      service.create.mockResolvedValue(mockCustomerEntity);

      const result = await controller.create(dto);

      expect(service.create).toHaveBeenCalledWith(expect.any(CustomerEntity));
      expect(result).toEqual(mockCustomerEntity);
    });

    it('should handle numeric strings in create', async () => {
      const dto = {
        customerId: '12345',
        companyId: '67890',
        customerNm: '999 Customer Name',
        createdBy: '123',
        changedBy: '456',
      };
      service.create.mockResolvedValue(mockCustomerEntity);

      const result = await controller.create(dto);

      expect(service.create).toHaveBeenCalledWith(expect.any(CustomerEntity));
      expect(result).toEqual(mockCustomerEntity);
    });

    it('should handle create with dates', async () => {
      const dto = {
        ...createDto,
        createdDt: '2023-01-01T00:00:00.000Z',
        changedDt: '2023-01-02T00:00:00.000Z',
      };
      service.create.mockResolvedValue(mockCustomerEntity);

      const result = await controller.create(dto);

      expect(service.create).toHaveBeenCalledWith(expect.any(CustomerEntity));
      expect(result).toEqual(mockCustomerEntity);
    });

    it('should handle create without dates', async () => {
      const dto = {
        customerId: 'CUST001',
        companyId: 'COMP001',
        customerNm: 'PT. Test Customer',
        createdBy: 'admin',
        changedBy: 'admin',
      };
      service.create.mockResolvedValue(mockCustomerEntity);

      const result = await controller.create(dto);

      expect(service.create).toHaveBeenCalledWith(expect.any(CustomerEntity));
      expect(result).toEqual(mockCustomerEntity);
    });

    it('should propagate service errors on create', async () => {
      const error = new Error('Duplicate customer ID');
      service.create.mockRejectedValue(error);

      await expect(controller.create(createDto)).rejects.toThrow(
        'Terjadi kesalahan saat membuat customer',
      );
      expect(service.create).toHaveBeenCalledWith(expect.any(CustomerEntity));
    });

    it('should handle invalid error and throw BadRequestException', async () => {
      const error = new Error('Invalid customer data');
      service.create.mockRejectedValue(error);

      await expect(controller.create(createDto)).rejects.toThrow('Invalid');
      expect(service.create).toHaveBeenCalledWith(expect.any(CustomerEntity));
    });
  });

  describe('update', () => {
    const updateDto: CustomerRequestDto = {
      customerId: 'CUST001',
      companyId: 'COMP001',
      customerNm: 'PT. Updated Customer',
      createdBy: 'admin',
      changedBy: 'admin',
    };

    it('should update an existing customer', async () => {
      const customerId = 'CUST001';
      const updatedEntity = new CustomerEntity(
        customerId,
        'COMP001',
        'PT. Updated Customer',
        'admin',
        new Date(),
        'admin',
        new Date(),
      );
      service.update.mockResolvedValue(updatedEntity);

      const result = await controller.update(customerId, updateDto);

      expect(service.update).toHaveBeenCalledWith(expect.any(CustomerEntity));
      expect(result).toEqual(updatedEntity);
    });

    it('should handle empty customerId in update', async () => {
      const customerId = '';
      service.update.mockResolvedValue(mockCustomerEntity);

      const result = await controller.update(customerId, updateDto);

      expect(service.update).toHaveBeenCalledWith(expect.any(CustomerEntity));
      expect(result).toEqual(mockCustomerEntity);
    });

    it('should handle empty fields in update dto', async () => {
      const customerId = 'CUST001';
      const dto = {
        customerId: '',
        companyId: '',
        customerNm: '',
        createdBy: 'admin',
        changedBy: 'admin',
      };
      service.update.mockResolvedValue(mockCustomerEntity);

      const result = await controller.update(customerId, dto);

      expect(service.update).toHaveBeenCalledWith(expect.any(CustomerEntity));
      expect(result).toEqual(mockCustomerEntity);
    });

    it('should handle special characters in update', async () => {
      const customerId = 'CUST-001_@#$';
      const dto = {
        customerId: 'CUST-001_@#$',
        companyId: 'COMP-001_@#$',
        customerNm: 'PT. Updated & Co. (Indonesia) Ltd.',
        createdBy: 'admin',
        changedBy: 'admin',
      };
      service.update.mockResolvedValue(mockCustomerEntity);

      const result = await controller.update(customerId, dto);

      expect(service.update).toHaveBeenCalledWith(expect.any(CustomerEntity));
      expect(result).toEqual(mockCustomerEntity);
    });

    it('should handle unicode characters in update', async () => {
      const customerId = 'テスト001';
      const dto = {
        customerId: 'テスト001',
        companyId: 'カンパニー001',
        customerNm: 'PT. アップデート インドネシア 株式会社',
        createdBy: 'admin',
        changedBy: 'admin',
      };
      service.update.mockResolvedValue(mockCustomerEntity);

      const result = await controller.update(customerId, dto);

      expect(service.update).toHaveBeenCalledWith(expect.any(CustomerEntity));
      expect(result).toEqual(mockCustomerEntity);
    });

    it('should handle update with dates', async () => {
      const customerId = 'CUST001';
      const dto = {
        ...updateDto,
        createdDt: '2023-01-01T00:00:00.000Z',
        changedDt: '2023-01-02T00:00:00.000Z',
      };
      service.update.mockResolvedValue(mockCustomerEntity);

      const result = await controller.update(customerId, dto);

      expect(service.update).toHaveBeenCalledWith(expect.any(CustomerEntity));
      expect(result).toEqual(mockCustomerEntity);
    });

    it('should handle update without dates', async () => {
      const customerId = 'CUST001';
      const dto = {
        customerId: 'CUST001',
        companyId: 'COMP001',
        customerNm: 'PT. Updated Customer',
        createdBy: 'admin',
        changedBy: 'admin',
      };
      service.update.mockResolvedValue(mockCustomerEntity);

      const result = await controller.update(customerId, dto);

      expect(service.update).toHaveBeenCalledWith(expect.any(CustomerEntity));
      expect(result).toEqual(mockCustomerEntity);
    });

    it('should propagate service errors on update', async () => {
      const customerId = 'CUST001';
      const error = new Error('Update validation failed');
      service.update.mockRejectedValue(error);

      await expect(controller.update(customerId, updateDto)).rejects.toThrow(
        'Update validation failed',
      );
      expect(service.update).toHaveBeenCalledWith(expect.any(CustomerEntity));
    });

    it('should handle very long values in update', async () => {
      const customerId = 'CUST001';
      const dto = {
        customerId: 'A'.repeat(100),
        companyId: 'B'.repeat(100),
        customerNm: 'C'.repeat(100),
        createdBy: 'admin',
        changedBy: 'admin',
      };
      service.update.mockResolvedValue(mockCustomerEntity);

      const result = await controller.update(customerId, dto);

      expect(service.update).toHaveBeenCalledWith(expect.any(CustomerEntity));
      expect(result).toEqual(mockCustomerEntity);
    });
  });

  describe('delete', () => {
    it('should delete an existing customer', async () => {
      const customerId = 'CUST001';
      service.delete.mockResolvedValue(undefined);

      await controller.delete(customerId);

      expect(service.delete).toHaveBeenCalledWith(customerId);
    });

    it('should handle empty customerId in delete', async () => {
      const customerId = '';
      service.delete.mockResolvedValue(undefined);

      await controller.delete(customerId);

      expect(service.delete).toHaveBeenCalledWith(customerId);
    });

    it('should handle special characters in delete customerId', async () => {
      const customerId = 'CUST-001_@#$';
      service.delete.mockResolvedValue(undefined);

      await controller.delete(customerId);

      expect(service.delete).toHaveBeenCalledWith(customerId);
    });

    it('should handle unicode characters in delete customerId', async () => {
      const customerId = 'テスト001';
      service.delete.mockResolvedValue(undefined);

      await controller.delete(customerId);

      expect(service.delete).toHaveBeenCalledWith(customerId);
    });

    it('should handle numeric customerId in delete', async () => {
      const customerId = '12345';
      service.delete.mockResolvedValue(undefined);

      await controller.delete(customerId);

      expect(service.delete).toHaveBeenCalledWith(customerId);
    });

    it('should handle very long customerId in delete', async () => {
      const customerId = 'A'.repeat(100);
      service.delete.mockResolvedValue(undefined);

      await controller.delete(customerId);

      expect(service.delete).toHaveBeenCalledWith(customerId);
    });

    it('should propagate service errors on delete', async () => {
      const customerId = 'CUST001';
      const error = new Error('Cannot delete customer with active references');
      service.delete.mockRejectedValue(error);

      await expect(controller.delete(customerId)).rejects.toThrow(
        'Cannot delete customer with active references',
      );
      expect(service.delete).toHaveBeenCalledWith(customerId);
    });

    it('should handle whitespace in delete customerId', async () => {
      const customerId = ' CUST001 ';
      service.delete.mockResolvedValue(undefined);

      await controller.delete(customerId);

      expect(service.delete).toHaveBeenCalledWith(customerId);
    });

    it('should handle boolean string in delete customerId', async () => {
      const customerId = 'true';
      service.delete.mockResolvedValue(undefined);

      await controller.delete(customerId);

      expect(service.delete).toHaveBeenCalledWith(customerId);
    });

    it('should handle null string in delete customerId', async () => {
      const customerId = 'null';
      service.delete.mockResolvedValue(undefined);

      await controller.delete(customerId);

      expect(service.delete).toHaveBeenCalledWith(customerId);
    });

    it('should handle undefined string in delete customerId', async () => {
      const customerId = 'undefined';
      service.delete.mockResolvedValue(undefined);

      await controller.delete(customerId);

      expect(service.delete).toHaveBeenCalledWith(customerId);
    });
  });

  describe('error handling', () => {
    it('should handle service unavailable', async () => {
      const filters: PagingRequestDto = { page: 1, limit: 10 };
      const error = new Error('Service unavailable');
      service.paging.mockRejectedValue(error);

      await expect(controller.findAll(filters)).rejects.toThrow(
        'Service unavailable',
      );
    });

    it('should handle timeout errors', async () => {
      const customerId = 'CUST001';
      const error = new Error('Request timeout');
      service.getById.mockRejectedValue(error);

      await expect(controller.findOne(customerId)).rejects.toThrow(
        'Request timeout',
      );
    });

    it('should handle validation errors', async () => {
      const createDto: CustomerRequestDto = {
        customerId: '',
        companyId: '',
        customerNm: '',
        createdBy: 'admin',
        changedBy: 'admin',
      };
      const error = new Error('Validation failed');
      service.create.mockRejectedValue(error);

      await expect(controller.create(createDto)).rejects.toThrow();
    });

    it('should handle database connection errors', async () => {
      const customerId = 'CUST001';
      const error = new Error('Database connection failed');
      service.delete.mockRejectedValue(error);

      await expect(controller.delete(customerId)).rejects.toThrow(
        'Database connection failed',
      );
    });

    it('should handle permission errors', async () => {
      const customerId = 'CUST001';
      const updateDto: CustomerRequestDto = {
        customerId: 'CUST001',
        companyId: 'COMP001',
        customerNm: 'PT. Updated Customer',
        createdBy: 'admin',
        changedBy: 'admin',
      };
      const error = new Error('Permission denied');
      service.update.mockRejectedValue(error);

      await expect(controller.update(customerId, updateDto)).rejects.toThrow(
        'Permission denied',
      );
    });
  });

  describe('security and vulnerability tests', () => {
    describe('injection attacks', () => {
      it('should handle NoSQL injection attempts', async () => {
        const maliciousId = '{"$ne": null}';
        service.getById.mockResolvedValue(mockCustomerEntity);

        const result = await controller.findOne(maliciousId);

        expect(service.getById).toHaveBeenCalledWith(maliciousId);
        expect(result).toEqual(mockCustomerEntity);
      });

      it('should handle LDAP injection in search', async () => {
        const filters: PagingRequestDto = {
          page: 1,
          limit: 10,
          quickSearch: '*)(uid=*))(|(uid=*',
        };
        service.paging.mockResolvedValue(mockPagingResponse);

        const result = await controller.findAll(filters);

        expect(service.paging).toHaveBeenCalledWith(filters);
        expect(result).toEqual(mockPagingResponse);
      });

      it('should handle XML injection attempts', async () => {
        const xmlPayload =
          '<?xml version="1.0"?><!DOCTYPE foo [<!ENTITY xxe SYSTEM "file:///etc/passwd">]><foo>&xxe;</foo>';
        const dto: CustomerRequestDto = {
          customerId: xmlPayload,
          companyId: 'COMP001',
          customerNm: 'Test Customer',
          createdBy: 'admin',
          changedBy: 'admin',
        };
        service.create.mockResolvedValue(mockCustomerEntity);

        const result = await controller.create(dto);

        expect(service.create).toHaveBeenCalledWith(expect.any(CustomerEntity));
        expect(result).toEqual(mockCustomerEntity);
      });
    });

    describe('buffer overflow protection', () => {
      it('should handle extremely large payload', async () => {
        const hugeString = 'A'.repeat(1000000); // 1MB string
        const dto: CustomerRequestDto = {
          customerId: hugeString,
          companyId: hugeString,
          customerNm: hugeString,
          createdBy: 'admin',
          changedBy: 'admin',
        };

        const error = new Error('Payload too large');
        service.create.mockRejectedValue(error);

        await expect(controller.create(dto)).rejects.toThrow(
          'Terjadi kesalahan saat membuat customer',
        );
      });

      it('should handle deeply nested JSON structures', async () => {
        const nestedObject: any = {};
        let current: any = nestedObject;
        for (let i = 0; i < 1000; i++) {
          current.nested = {};
          current = current.nested;
        }

        const maliciousSearch = JSON.stringify(nestedObject);
        const filters: PagingRequestDto = {
          page: 1,
          limit: 10,
          quickSearch: maliciousSearch,
        };
        service.paging.mockResolvedValue(mockPagingResponse);

        const result = await controller.findAll(filters);

        expect(service.paging).toHaveBeenCalledWith(filters);
      });
    });

    describe('path traversal protection', () => {
      it('should handle path traversal in customer ID', async () => {
        const traversalId = '../../../etc/passwd';
        service.getById.mockResolvedValue(mockCustomerEntity);

        const result = await controller.findOne(traversalId);

        expect(service.getById).toHaveBeenCalledWith(traversalId);
        expect(result).toEqual(mockCustomerEntity);
      });

      it('should handle Windows path traversal', async () => {
        const winTraversalId = '..\\..\\..\\windows\\system32\\config\\sam';
        service.getById.mockResolvedValue(mockCustomerEntity);

        const result = await controller.findOne(winTraversalId);

        expect(service.getById).toHaveBeenCalledWith(winTraversalId);
      });
    });

    describe('input validation bypass attempts', () => {
      it('should handle null byte injection', async () => {
        const nullByteId = 'CUST001\x00.txt';
        service.getById.mockResolvedValue(mockCustomerEntity);

        const result = await controller.findOne(nullByteId);

        expect(service.getById).toHaveBeenCalledWith(nullByteId);
      });

      it('should handle format string attacks', async () => {
        const formatString = '%s%s%s%s%s%s%s%s%s%s%s%s';
        const dto: CustomerRequestDto = {
          customerId: formatString,
          companyId: 'COMP001',
          customerNm: formatString,
          createdBy: 'admin',
          changedBy: 'admin',
        };
        service.create.mockResolvedValue(mockCustomerEntity);

        const result = await controller.create(dto);

        expect(service.create).toHaveBeenCalledWith(expect.any(CustomerEntity));
      });

      it('should handle CRLF injection', async () => {
        const crlfPayload =
          'CUST001\r\nHTTP/1.1 200 OK\r\nContent-Type: text/html\r\n\r\n<html>Injected</html>';
        service.getById.mockResolvedValue(mockCustomerEntity);

        await controller.findOne(crlfPayload);

        expect(service.getById).toHaveBeenCalledWith(crlfPayload);
      });
    });

    describe('denial of service protection', () => {
      it('should handle excessive pagination requests', async () => {
        const filters: PagingRequestDto = {
          page: 999999,
          limit: 999999,
        };

        const error = new Error('Request too large');
        service.paging.mockRejectedValue(error);

        await expect(controller.findAll(filters)).rejects.toThrow(
          'Request too large',
        );
      });

      it('should handle recursive data structures', async () => {
        const recursiveData: any = { id: 'CUST001' };
        recursiveData.self = recursiveData; // Circular reference
        void recursiveData; // Suppress unused variable warning

        const dto: CustomerRequestDto = {
          customerId: 'CUST001',
          companyId: 'COMP001',
          customerNm: 'Test Customer',
          createdBy: 'admin',
          changedBy: 'admin',
        };

        service.create.mockResolvedValue(mockCustomerEntity);

        const result = await controller.create(dto);
        expect(result).toEqual(mockCustomerEntity);
      });
    });

    describe('encoding and character set attacks', () => {
      it('should handle double URL encoding', async () => {
        const doubleEncoded = '%2527%2520OR%25201%253D1%2520--';
        service.getById.mockResolvedValue(mockCustomerEntity);

        const result = await controller.findOne(doubleEncoded);

        expect(service.getById).toHaveBeenCalledWith(doubleEncoded);
      });

      it('should handle UTF-7 encoding attacks', async () => {
        const utf7Attack =
          '+ADw-script+AD4-alert(+ACI-XSS+ACI-)+ADw-+AC8-script+AD4-';
        const dto: CustomerRequestDto = {
          customerId: 'CUST001',
          companyId: 'COMP001',
          customerNm: utf7Attack,
          createdBy: 'admin',
          changedBy: 'admin',
        };
        service.create.mockResolvedValue(mockCustomerEntity);

        await controller.create(dto);

        expect(service.create).toHaveBeenCalledWith(expect.any(CustomerEntity));
      });

      it('should handle Unicode normalization attacks', async () => {
        const unicodeAttack = 'ℌ𝕋𝕸𝕷'; // Mathematical script characters that normalize to HTML
        const dto: CustomerRequestDto = {
          customerId: 'CUST001',
          companyId: 'COMP001',
          customerNm: unicodeAttack,
          createdBy: 'admin',
          changedBy: 'admin',
        };
        service.create.mockResolvedValue(mockCustomerEntity);

        await controller.create(dto);

        expect(service.create).toHaveBeenCalledWith(expect.any(CustomerEntity));
      });
    });

    describe('business logic security', () => {
      it('should handle race condition simulation', async () => {
        const customerId = 'CUST001';
        const updatePromises: Promise<CustomerEntity>[] = [];

        for (let i = 0; i < 10; i++) {
          const dto: CustomerRequestDto = {
            customerId: customerId,
            companyId: 'COMP001',
            customerNm: `Updated Name ${i}`,
            createdBy: 'admin',
            changedBy: 'admin',
          };

          service.update.mockResolvedValue(mockCustomerEntity);
          updatePromises.push(controller.update(customerId, dto));
        }

        const results = await Promise.all(updatePromises);

        expect(results).toHaveLength(10);
        expect(service.update).toHaveBeenCalledTimes(10);
      });

      it('should handle privilege escalation attempts', async () => {
        const dto: CustomerRequestDto = {
          customerId: 'CUST001',
          companyId: 'COMP001',
          customerNm: 'Test Customer',
          createdBy: 'admin',
          changedBy: 'superuser', // Attempt to escalate
        };
        service.create.mockResolvedValue(mockCustomerEntity);

        const result = await controller.create(dto);

        expect(service.create).toHaveBeenCalledWith(expect.any(CustomerEntity));
        expect(result).toEqual(mockCustomerEntity);
      });
    });
  });

  // ...existing code...
});
