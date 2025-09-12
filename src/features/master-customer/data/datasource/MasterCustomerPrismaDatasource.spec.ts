/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/unbound-method */

import { Test, TestingModule } from '@nestjs/testing';
import { CustomerPrismaDatasource } from './MasterCustomerPrismaDatasource';
import { PrismaService } from '../../../../core/services/prisma.service';
import { CustomerEntity } from '../../domain/entity/MasterCustomerEntity';
import {
  PagingRequestDto,
  SearchDto,
  SortDto,
} from '../../../../core/domain/DataTransferObject';
import { PrismaWhereUtil } from '../../../../core/utils/prisma-where.util';
import { PrismaSortUtil } from '../../../../core/utils/prisma-sort.util';

// Mock PrismaWhereUtil dan PrismaSortUtil
jest.mock('../../../../core/utils/prisma-where.util');
jest.mock('../../../../core/utils/prisma-sort.util');

// Mock CustomerEntity untuk testing
const mockCustomerEntity = new CustomerEntity(
  'CUST001',
  'COMP001',
  'PT. Customer Test Indonesia',
  'admin',
  new Date('2023-01-01'),
  'admin',
  new Date('2023-01-01'),
);

const mockCustomerData = {
  customerId: 'CUST001',
  companyId: 'COMP001',
  customerNm: 'PT. Customer Test Indonesia',
  createdBy: 'admin',
  createdDt: new Date('2023-01-01'),
  changedBy: 'admin',
  changedDt: new Date('2023-01-01'),
};

describe('CustomerPrismaDatasource', () => {
  let datasource: CustomerPrismaDatasource;
  let mockPrismaService: any;
  let mockPrismaWhereUtil: jest.Mocked<typeof PrismaWhereUtil>;
  let mockPrismaSortUtil: jest.Mocked<typeof PrismaSortUtil>;

  beforeEach(async () => {
    mockPrismaService = {
      tmsCustomer: {
        findMany: jest.fn(),
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
        count: jest.fn(),
      },
    };

    // Setup mock utility functions
    mockPrismaWhereUtil = PrismaWhereUtil as jest.Mocked<
      typeof PrismaWhereUtil
    >;
    mockPrismaSortUtil = PrismaSortUtil as jest.Mocked<typeof PrismaSortUtil>;

    // Default mock implementations
    mockPrismaWhereUtil.buildWhere = jest.fn().mockReturnValue({});
    mockPrismaSortUtil.buildOrderBy = jest.fn().mockReturnValue([]);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CustomerPrismaDatasource,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    datasource = module.get<CustomerPrismaDatasource>(CustomerPrismaDatasource);
  });

  beforeEach(() => {
    jest.clearAllMocks();
    // Reset utility mocks to defaults
    mockPrismaWhereUtil.buildWhere = jest.fn().mockReturnValue({});
    mockPrismaSortUtil.buildOrderBy = jest.fn().mockReturnValue([]);
  });

  describe('findAll', () => {
    describe('📊 Positive Test Cases', () => {
      it('harus berhasil mendapatkan semua customer dengan paging default (tanpa filter)', async () => {
        // Arrange
        const mockCustomers = [mockCustomerData];
        const mockPagingRequest: PagingRequestDto = {
          page: 1,
          limit: 10,
          quickSearch: '',
          search: [],
          sort: [],
        };

        mockPrismaService.tmsCustomer.findMany.mockResolvedValue(mockCustomers);
        mockPrismaService.tmsCustomer.count.mockResolvedValue(1);

        // Act
        const result = await datasource.findAll(mockPagingRequest);

        // Assert
        expect(result).toEqual({
          data: [mockCustomerEntity],
          totalItems: 1,
          currentPage: 1,
          totalPages: 1,
        });
        expect(mockPrismaService.tmsCustomer.findMany).toHaveBeenCalledWith({
          where: {},
          skip: 0,
          take: 10,
          orderBy: undefined,
        });
        expect(mockPrismaService.tmsCustomer.count).toHaveBeenCalledWith({
          where: {},
        });
      });

      it('harus berhasil mendapatkan customer dengan quick search', async () => {
        // Arrange
        const mockCustomers = [mockCustomerData];
        const mockPagingRequest: PagingRequestDto = {
          page: 1,
          limit: 10,
          quickSearch: 'CUST001',
          // No search property to test only quickSearch
        };

        mockPrismaService.tmsCustomer.findMany.mockResolvedValue(mockCustomers);
        mockPrismaService.tmsCustomer.count.mockResolvedValue(1);

        // Act
        const result = await datasource.findAll(mockPagingRequest);

        // Assert
        expect(result.data).toEqual([mockCustomerEntity]);
        expect(mockPrismaService.tmsCustomer.findMany).toHaveBeenCalledWith({
          where: {
            OR: [
              {
                customerId: {
                  contains: 'CUST001',
                  mode: 'insensitive',
                },
              },
              {
                customerNm: {
                  contains: 'CUST001',
                  mode: 'insensitive',
                },
              },
            ],
          },
          skip: 0,
          take: 10,
          orderBy: undefined,
        });
      });

      it('harus berhasil mendapatkan customer dengan advanced search', async () => {
        // Arrange
        const mockCustomers = [mockCustomerData];
        const mockSearchFilters: SearchDto[] = [
          {
            field: 'customerNm',
            type: 'string',
            operator: 'contains',
            value: 'PT.',
          },
        ];
        const mockPagingRequest: PagingRequestDto = {
          page: 1,
          limit: 10,
          search: mockSearchFilters,
          sort: [],
        };

        const mockWhereClause = {
          customerNm: {
            contains: 'PT.',
            mode: 'insensitive',
          },
        };

        mockPrismaWhereUtil.buildWhere.mockReturnValue(mockWhereClause);
        mockPrismaService.tmsCustomer.findMany.mockResolvedValue(mockCustomers);
        mockPrismaService.tmsCustomer.count.mockResolvedValue(1);

        // Act
        const result = await datasource.findAll(mockPagingRequest);

        // Assert
        expect(result.data).toEqual([mockCustomerEntity]);
        expect(mockPrismaWhereUtil.buildWhere).toHaveBeenCalledWith(
          mockSearchFilters,
        );
        expect(mockPrismaService.tmsCustomer.findMany).toHaveBeenCalledWith({
          where: mockWhereClause,
          skip: 0,
          take: 10,
          orderBy: undefined,
        });
      });

      it('harus berhasil mendapatkan customer dengan kombinasi quick search dan advanced search', async () => {
        // Arrange
        const mockCustomers = [mockCustomerData];
        const mockSearchFilters: SearchDto[] = [
          {
            field: 'customerNm',
            type: 'string',
            operator: 'contains',
            value: 'PT.',
          },
        ];
        const mockPagingRequest: PagingRequestDto = {
          page: 1,
          limit: 10,
          quickSearch: 'CUST001',
          search: mockSearchFilters,
          sort: [],
        };

        const mockWhereClause = {
          customerNm: {
            contains: 'PT.',
            mode: 'insensitive',
          },
        };

        mockPrismaWhereUtil.buildWhere.mockReturnValue(mockWhereClause);
        mockPrismaService.tmsCustomer.findMany.mockResolvedValue(mockCustomers);
        mockPrismaService.tmsCustomer.count.mockResolvedValue(1);

        // Act
        const result = await datasource.findAll(mockPagingRequest);

        // Assert
        expect(result.data).toEqual([mockCustomerEntity]);
        expect(mockPrismaWhereUtil.buildWhere).toHaveBeenCalledWith(
          mockSearchFilters,
        );
        expect(mockPrismaService.tmsCustomer.findMany).toHaveBeenCalledWith({
          where: {
            AND: [
              {
                OR: [
                  {
                    customerId: {
                      contains: 'CUST001',
                      mode: 'insensitive',
                    },
                  },
                  {
                    customerNm: {
                      contains: 'CUST001',
                      mode: 'insensitive',
                    },
                  },
                ],
              },
              mockWhereClause,
            ],
          },
          skip: 0,
          take: 10,
          orderBy: undefined,
        });
      });

      it('harus berhasil mendapatkan customer dengan sorting', async () => {
        // Arrange
        const mockCustomers = [mockCustomerData];
        const mockSortFilters: SortDto[] = [
          {
            field: 'customerNm',
            direction: 'asc',
          },
        ];
        const mockPagingRequest: PagingRequestDto = {
          page: 1,
          limit: 10,
          sort: mockSortFilters,
        };

        const mockOrderBy = [{ customerNm: 'asc' }];

        mockPrismaSortUtil.buildOrderBy.mockReturnValue(mockOrderBy);
        mockPrismaService.tmsCustomer.findMany.mockResolvedValue(mockCustomers);
        mockPrismaService.tmsCustomer.count.mockResolvedValue(1);

        // Act
        const result = await datasource.findAll(mockPagingRequest);

        // Assert
        expect(result.data).toEqual([mockCustomerEntity]);
        expect(mockPrismaSortUtil.buildOrderBy).toHaveBeenCalledWith(
          mockSortFilters,
        );
        expect(mockPrismaService.tmsCustomer.findMany).toHaveBeenCalledWith({
          where: {},
          skip: 0,
          take: 10,
          orderBy: mockOrderBy,
        });
      });

      it('harus berhasil mendapatkan customer dengan pagination yang berbeda', async () => {
        // Arrange
        const mockCustomers = [mockCustomerData];
        const mockPagingRequest: PagingRequestDto = {
          page: 2,
          limit: 5,
        };

        mockPrismaService.tmsCustomer.findMany.mockResolvedValue(mockCustomers);
        mockPrismaService.tmsCustomer.count.mockResolvedValue(10);

        // Act
        const result = await datasource.findAll(mockPagingRequest);

        // Assert
        expect(result).toEqual({
          data: [mockCustomerEntity],
          totalItems: 10,
          currentPage: 2,
          totalPages: 2,
        });
        expect(mockPrismaService.tmsCustomer.findMany).toHaveBeenCalledWith({
          where: {},
          skip: 5, // (page - 1) * limit = (2 - 1) * 5 = 5
          take: 5,
          orderBy: undefined,
        });
      });

      it('harus berhasil menangani hasil kosong', async () => {
        // Arrange
        const mockPagingRequest: PagingRequestDto = {
          page: 1,
          limit: 10,
        };

        mockPrismaService.tmsCustomer.findMany.mockResolvedValue([]);
        mockPrismaService.tmsCustomer.count.mockResolvedValue(0);

        // Act
        const result = await datasource.findAll(mockPagingRequest);

        // Assert
        expect(result).toEqual({
          data: [],
          totalItems: 0,
          currentPage: 1,
          totalPages: 0,
        });
      });
    });

    describe('💥 Negative Test Cases', () => {
      it('harus melempar error ketika prisma findMany gagal', async () => {
        // Arrange
        const mockPagingRequest: PagingRequestDto = {
          page: 1,
          limit: 10,
        };
        const mockError = new Error('Database connection failed');

        mockPrismaService.tmsCustomer.findMany.mockRejectedValue(mockError);

        // Act & Assert
        await expect(datasource.findAll(mockPagingRequest)).rejects.toThrow(
          'Database connection failed',
        );
        expect(mockPrismaService.tmsCustomer.findMany).toHaveBeenCalled();
      });

      it('harus melempar error ketika prisma count gagal', async () => {
        // Arrange
        const mockPagingRequest: PagingRequestDto = {
          page: 1,
          limit: 10,
        };
        const mockCustomers = [mockCustomerData];
        const mockError = new Error('Database connection failed');

        mockPrismaService.tmsCustomer.findMany.mockResolvedValue(mockCustomers);
        mockPrismaService.tmsCustomer.count.mockRejectedValue(mockError);

        // Act & Assert
        await expect(datasource.findAll(mockPagingRequest)).rejects.toThrow(
          'Database connection failed',
        );
      });
    });
  });

  describe('findById', () => {
    describe('📊 Positive Test Cases', () => {
      it('harus berhasil mendapatkan customer berdasarkan ID', async () => {
        // Arrange
        const customerId = 'CUST001';
        mockPrismaService.tmsCustomer.findUnique.mockResolvedValue(
          mockCustomerData,
        );

        // Act
        const result = await datasource.findById(customerId);

        // Assert
        expect(result).toEqual(mockCustomerEntity);
        expect(mockPrismaService.tmsCustomer.findUnique).toHaveBeenCalledWith({
          where: { customerId: 'CUST001' },
        });
      });

      it('harus return null ketika customer tidak ditemukan', async () => {
        // Arrange
        const customerId = 'NOTFOUND';
        mockPrismaService.tmsCustomer.findUnique.mockResolvedValue(null);

        // Act
        const result = await datasource.findById(customerId);

        // Assert
        expect(result).toBeNull();
        expect(mockPrismaService.tmsCustomer.findUnique).toHaveBeenCalledWith({
          where: { customerId: 'NOTFOUND' },
        });
      });
    });

    describe('💥 Negative Test Cases', () => {
      it('harus melempar error ketika prisma findUnique gagal', async () => {
        // Arrange
        const customerId = 'CUST001';
        const mockError = new Error('Database connection failed');
        mockPrismaService.tmsCustomer.findUnique.mockRejectedValue(mockError);

        // Act & Assert
        await expect(datasource.findById(customerId)).rejects.toThrow(
          'Database connection failed',
        );
      });
    });
  });

  describe('create', () => {
    describe('📊 Positive Test Cases', () => {
      it('harus berhasil membuat customer baru', async () => {
        // Arrange
        const newCustomerEntity = new CustomerEntity(
          'CUST002',
          'COMP001',
          'PT. New Customer Ltd',
          'admin',
          new Date('2023-02-01'),
          'admin',
          new Date('2023-02-01'),
        );

        const mockCreatedData = {
          customerId: 'CUST002',
          companyId: 'COMP001',
          customerNm: 'PT. New Customer Ltd',
          createdBy: 'admin',
          createdDt: new Date('2023-02-01'),
          changedBy: 'admin',
          changedDt: new Date('2023-02-01'),
        };

        mockPrismaService.tmsCustomer.create.mockResolvedValue(mockCreatedData);

        // Act
        const result = await datasource.create(newCustomerEntity);

        // Assert
        expect(result).toEqual(newCustomerEntity);
        expect(mockPrismaService.tmsCustomer.create).toHaveBeenCalledWith({
          data: {
            customerId: 'CUST002',
            companyId: 'COMP001',
            customerNm: 'PT. New Customer Ltd',
            createdBy: 'admin',
            createdDt: new Date('2023-02-01'),
            changedBy: 'admin',
            changedDt: new Date('2023-02-01'),
          },
        });
      });
    });

    describe('💥 Negative Test Cases', () => {
      it('harus melempar error ketika prisma create gagal', async () => {
        // Arrange
        const newCustomerEntity = mockCustomerEntity;
        const mockError = new Error('Unique constraint violation');
        mockPrismaService.tmsCustomer.create.mockRejectedValue(mockError);

        // Act & Assert
        await expect(datasource.create(newCustomerEntity)).rejects.toThrow(
          'Unique constraint violation',
        );
      });
    });
  });

  describe('update', () => {
    describe('📊 Positive Test Cases', () => {
      it('harus berhasil mengupdate customer', async () => {
        // Arrange
        const updatedCustomerEntity = new CustomerEntity(
          'CUST001',
          'COMP001',
          'PT. Customer Updated Name',
          'admin',
          new Date('2023-01-01'),
          'updater',
          new Date('2023-02-01'),
        );

        const mockUpdatedData = {
          customerId: 'CUST001',
          companyId: 'COMP001',
          customerNm: 'PT. Customer Updated Name',
          createdBy: 'admin',
          createdDt: new Date('2023-01-01'),
          changedBy: 'updater',
          changedDt: new Date('2023-02-01'),
        };

        mockPrismaService.tmsCustomer.update.mockResolvedValue(mockUpdatedData);

        // Act
        const result = await datasource.update(updatedCustomerEntity);

        // Assert
        expect(result).toEqual(updatedCustomerEntity);
        expect(mockPrismaService.tmsCustomer.update).toHaveBeenCalledWith({
          where: { customerId: 'CUST001' },
          data: {
            customerNm: 'PT. Customer Updated Name',
            changedBy: 'updater',
            changedDt: new Date('2023-02-01'),
          },
        });
      });
    });

    describe('💥 Negative Test Cases', () => {
      it('harus melempar error "Customer tidak ditemukan" ketika customer tidak ada (P2025)', async () => {
        // Arrange
        const updatedCustomerEntity = mockCustomerEntity;
        const mockError = { code: 'P2025', message: 'Record not found' };
        mockPrismaService.tmsCustomer.update.mockRejectedValue(mockError);

        // Act & Assert
        await expect(datasource.update(updatedCustomerEntity)).rejects.toThrow(
          'Customer tidak ditemukan',
        );
      });

      it('harus melempar error original ketika bukan P2025', async () => {
        // Arrange
        const updatedCustomerEntity = mockCustomerEntity;
        const mockError = new Error('Database connection failed');
        mockPrismaService.tmsCustomer.update.mockRejectedValue(mockError);

        // Act & Assert
        await expect(datasource.update(updatedCustomerEntity)).rejects.toThrow(
          'Database connection failed',
        );
      });
    });
  });

  describe('delete', () => {
    describe('📊 Positive Test Cases', () => {
      it('harus berhasil menghapus customer', async () => {
        // Arrange
        const customerId = 'CUST001';
        mockPrismaService.tmsCustomer.delete.mockResolvedValue(
          mockCustomerData,
        );

        // Act
        await datasource.delete(customerId);

        // Assert
        expect(mockPrismaService.tmsCustomer.delete).toHaveBeenCalledWith({
          where: { customerId: 'CUST001' },
        });
      });
    });

    describe('💥 Negative Test Cases', () => {
      it('harus melempar error "Customer tidak ditemukan" ketika customer tidak ada (P2025)', async () => {
        // Arrange
        const customerId = 'NOTFOUND';
        const mockError = { code: 'P2025', message: 'Record not found' };
        mockPrismaService.tmsCustomer.delete.mockRejectedValue(mockError);

        // Act & Assert
        await expect(datasource.delete(customerId)).rejects.toThrow(
          'Customer tidak ditemukan',
        );
      });

      it('harus melempar error original ketika bukan P2025', async () => {
        // Arrange
        const customerId = 'CUST001';
        const mockError = new Error('Database connection failed');
        mockPrismaService.tmsCustomer.delete.mockRejectedValue(mockError);

        // Act & Assert
        await expect(datasource.delete(customerId)).rejects.toThrow(
          'Database connection failed',
        );
      });
    });
  });
});
