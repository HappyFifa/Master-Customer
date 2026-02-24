import { Test, TestingModule } from '@nestjs/testing';
import { PlantPrismaDatasource } from './PlantPrismaDatasource';
import { PrismaService } from '../../../../core/services/prisma.service';
import { PlantEntity } from '../../domain/entity/PlantEntity';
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

// Mock PlantEntity untuk testing
const mockPlantEntity = new PlantEntity(
  'PLANT001',
  'COMPANY001',
  'Plant Test Factory',
  'admin',
  new Date('2023-01-01'),
  'admin',
  new Date('2023-01-01'),
);

describe('PlantPrismaDatasource', () => {
  let datasource: PlantPrismaDatasource;
  let mockPrismaService: any;
  let mockPrismaWhereUtil: jest.Mocked<typeof PrismaWhereUtil>;
  let mockPrismaSortUtil: jest.Mocked<typeof PrismaSortUtil>;

  beforeEach(async () => {
    mockPrismaService = {
      tmsPlant: {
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
        PlantPrismaDatasource,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    datasource = module.get<PlantPrismaDatasource>(PlantPrismaDatasource);
  });

  beforeEach(() => {
    jest.clearAllMocks();
    // Reset utility mocks to defaults
    mockPrismaWhereUtil.buildWhere = jest.fn().mockReturnValue({});
    mockPrismaSortUtil.buildOrderBy = jest.fn().mockReturnValue([]);
  });

  describe('findAll', () => {
    describe('📊 Positive Test Cases', () => {
      it('harus berhasil mendapatkan semua plant dengan paging default (tanpa filter)', async () => {
        // Arrange
        const mockPlants = [mockPlantEntity];
        const mockPagingRequest: PagingRequestDto = {
          page: 1,
          limit: 10,
          quickSearch: '',
          search: [],
          sort: [],
        };

        mockPrismaService.tmsPlant.findMany.mockResolvedValue(mockPlants);
        mockPrismaService.tmsPlant.count.mockResolvedValue(1);

        // Act
        const result = await datasource.findAll(mockPagingRequest);

        // Assert
        expect(result).toEqual({
          data: mockPlants,
          totalItems: 1,
          currentPage: 1,
          totalPages: 1,
        });
        expect(mockPrismaService.tmsPlant.findMany).toHaveBeenCalledWith({
          where: {},
          skip: 0,
          take: 10,
          orderBy: undefined, // array kosong akan menjadi undefined
        });
        expect(mockPrismaService.tmsPlant.count).toHaveBeenCalledWith({
          where: {},
        });
      });

      it('harus berhasil dengan quickSearch saja', async () => {
        // Arrange
        const mockPlants = [mockPlantEntity];
        const mockPagingRequest: PagingRequestDto = {
          page: 1,
          limit: 10,
          quickSearch: 'Plant Test',
          search: [],
          sort: [],
        };

        mockPrismaService.tmsPlant.findMany.mockResolvedValue(mockPlants);
        mockPrismaService.tmsPlant.count.mockResolvedValue(1);

        // Act
        const result = await datasource.findAll(mockPagingRequest);

        // Assert
        expect(result.data).toEqual(mockPlants);
        expect(mockPrismaService.tmsPlant.findMany).toHaveBeenCalledWith({
          where: {
            AND: [
              {
                OR: [
                  { plantNm: { contains: 'Plant Test', mode: 'insensitive' } },
                ],
              },
              {},
            ],
          },
          skip: 0,
          take: 10,
          orderBy: undefined,
        });
      });

      it('harus berhasil dengan advanced search saja', async () => {
        // Arrange
        const mockPlants = [mockPlantEntity];
        const searchDto: SearchDto = {
          field: 'plantNm',
          type: 'string',
          operator: 'contains',
          value: 'Factory',
        };
        const mockPagingRequest: PagingRequestDto = {
          page: 1,
          limit: 10,
          quickSearch: '',
          search: [searchDto],
          sort: [],
        };

        const mockWhere = {
          plantNm: { contains: 'Factory', mode: 'insensitive' },
        };
        mockPrismaWhereUtil.buildWhere.mockReturnValue(mockWhere);

        mockPrismaService.tmsPlant.findMany.mockResolvedValue(mockPlants);
        mockPrismaService.tmsPlant.count.mockResolvedValue(1);

        // Act
        const result = await datasource.findAll(mockPagingRequest);

        // Assert
        expect(result.data).toEqual(mockPlants);
        expect(mockPrismaWhereUtil.buildWhere).toHaveBeenCalledWith([
          searchDto,
        ]);
        expect(mockPrismaService.tmsPlant.findMany).toHaveBeenCalledWith({
          where: mockWhere,
          skip: 0,
          take: 10,
          orderBy: undefined,
        });
      });

      it('harus berhasil dengan kombinasi quickSearch dan advanced search', async () => {
        // Arrange
        const mockPlants = [mockPlantEntity];
        const searchDto: SearchDto = {
          field: 'plantNm',
          type: 'string',
          operator: 'contains',
          value: 'Factory',
        };
        const mockPagingRequest: PagingRequestDto = {
          page: 1,
          limit: 10,
          quickSearch: 'Plant Test',
          search: [searchDto],
          sort: [],
        };

        const mockSearchWhere = {
          plantNm: { contains: 'Factory', mode: 'insensitive' },
        };
        mockPrismaWhereUtil.buildWhere.mockReturnValue(mockSearchWhere);

        mockPrismaService.tmsPlant.findMany.mockResolvedValue(mockPlants);
        mockPrismaService.tmsPlant.count.mockResolvedValue(1);

        // Act
        const result = await datasource.findAll(mockPagingRequest);

        // Assert
        expect(result.data).toEqual(mockPlants);
        expect(mockPrismaWhereUtil.buildWhere).toHaveBeenCalledWith([
          searchDto,
        ]);
        expect(mockPrismaService.tmsPlant.findMany).toHaveBeenCalledWith({
          where: {
            AND: [
              {
                OR: [
                  { plantNm: { contains: 'Plant Test', mode: 'insensitive' } },
                ],
              },
              mockSearchWhere,
            ],
          },
          skip: 0,
          take: 10,
          orderBy: undefined,
        });
      });

      it('harus berhasil dengan sorting', async () => {
        // Arrange
        const mockPlants = [mockPlantEntity];
        const sortDto: SortDto = {
          field: 'plantNm',
          direction: 'asc',
        };
        const mockPagingRequest: PagingRequestDto = {
          page: 1,
          limit: 10,
          quickSearch: '',
          search: [],
          sort: [sortDto],
        };

        const mockOrderBy = [{ plantNm: 'asc' }];
        mockPrismaSortUtil.buildOrderBy.mockReturnValue(mockOrderBy);

        mockPrismaService.tmsPlant.findMany.mockResolvedValue(mockPlants);
        mockPrismaService.tmsPlant.count.mockResolvedValue(1);

        // Act
        const result = await datasource.findAll(mockPagingRequest);

        // Assert
        expect(mockPrismaSortUtil.buildOrderBy).toHaveBeenCalledWith([sortDto]);
        expect(mockPrismaService.tmsPlant.findMany).toHaveBeenCalledWith({
          where: {},
          skip: 0,
          take: 10,
          orderBy: mockOrderBy,
        });
      });

      it('harus berhasil dengan pagination custom', async () => {
        // Arrange
        const mockPlants = [mockPlantEntity];
        const mockPagingRequest: PagingRequestDto = {
          page: 2,
          limit: 5,
          quickSearch: '',
          search: [],
          sort: [],
        };

        mockPrismaService.tmsPlant.findMany.mockResolvedValue(mockPlants);
        mockPrismaService.tmsPlant.count.mockResolvedValue(1);

        // Act
        const result = await datasource.findAll(mockPagingRequest);

        // Assert
        expect(mockPrismaService.tmsPlant.findMany).toHaveBeenCalledWith({
          where: {},
          skip: 5, // (page 2 - 1) * limit 5
          take: 5,
          orderBy: undefined,
        });
        expect(result.currentPage).toBe(2);
      });
    });

    describe('❌ Negative Test Cases', () => {
      it('harus throw error ketika prisma findMany gagal', async () => {
        // Arrange
        const mockPagingRequest: PagingRequestDto = {
          page: 1,
          limit: 10,
          quickSearch: '',
          search: [],
          sort: [],
        };

        mockPrismaService.tmsPlant.findMany.mockRejectedValue(
          new Error('Database connection failed'),
        );
        mockPrismaService.tmsPlant.count.mockRejectedValue(
          new Error('Database connection failed'),
        );

        // Act & Assert
        await expect(datasource.findAll(mockPagingRequest)).rejects.toThrow(
          'Database connection failed',
        );
      });

      it('harus throw error ketika prisma count gagal', async () => {
        // Arrange
        const mockPagingRequest: PagingRequestDto = {
          page: 1,
          limit: 10,
          quickSearch: '',
          search: [],
          sort: [],
        };

        mockPrismaService.tmsPlant.findMany.mockResolvedValue([]);
        mockPrismaService.tmsPlant.count.mockRejectedValue(
          new Error('Count query failed'),
        );

        // Act & Assert
        await expect(datasource.findAll(mockPagingRequest)).rejects.toThrow(
          'Count query failed',
        );
      });
    });

    describe('🔄 Edge Test Cases', () => {
      it('harus handle pagination dengan nilai undefined (menggunakan default)', async () => {
        // Arrange
        const mockPlants = [mockPlantEntity];
        const mockPagingRequest: PagingRequestDto = {
          page: undefined,
          limit: undefined,
          quickSearch: '',
          search: [],
          sort: [],
        };

        mockPrismaService.tmsPlant.findMany.mockResolvedValue(mockPlants);
        mockPrismaService.tmsPlant.count.mockResolvedValue(1);

        // Act
        const result = await datasource.findAll(mockPagingRequest);

        // Assert
        expect(mockPrismaService.tmsPlant.findMany).toHaveBeenCalledWith({
          where: {},
          skip: 0, // default to page 1
          take: 10, // default limit
          orderBy: undefined,
        });
        expect(result.currentPage).toBe(1); // default page
      });

      it('harus handle quickSearch dengan string kosong', async () => {
        // Arrange
        const mockPlants = [mockPlantEntity];
        const mockPagingRequest: PagingRequestDto = {
          page: 1,
          limit: 10,
          quickSearch: '',
          search: [],
          sort: [],
        };

        mockPrismaService.tmsPlant.findMany.mockResolvedValue(mockPlants);
        mockPrismaService.tmsPlant.count.mockResolvedValue(1);

        // Act
        const result = await datasource.findAll(mockPagingRequest);

        // Assert - quickSearch kosong tidak menambahkan where clause
        expect(mockPrismaService.tmsPlant.findMany).toHaveBeenCalledWith({
          where: {},
          skip: 0,
          take: 10,
          orderBy: undefined,
        });
      });

      it('harus handle array kosong untuk search dan sort', async () => {
        // Arrange
        const mockPlants = [mockPlantEntity];
        const mockPagingRequest: PagingRequestDto = {
          page: 1,
          limit: 10,
          quickSearch: 'test',
          search: [],
          sort: [],
        };

        mockPrismaService.tmsPlant.findMany.mockResolvedValue(mockPlants);
        mockPrismaService.tmsPlant.count.mockResolvedValue(1);

        // Act
        const result = await datasource.findAll(mockPagingRequest);

        // Assert
        expect(mockPrismaService.tmsPlant.findMany).toHaveBeenCalledWith({
          where: {
            AND: [
              {
                OR: [{ plantNm: { contains: 'test', mode: 'insensitive' } }],
              },
              {},
            ],
          },
          skip: 0,
          take: 10,
          orderBy: undefined,
        });
      });
    });

    describe('🛡️ Vulnerability Test Cases', () => {
      it('harus handle SQL injection attempt di quickSearch', async () => {
        // Arrange
        const mockPlants = [];
        const maliciousInput = "'; DROP TABLE tms_plant; --";
        const mockPagingRequest: PagingRequestDto = {
          page: 1,
          limit: 10,
          quickSearch: maliciousInput,
          search: [],
          sort: [],
        };

        mockPrismaService.tmsPlant.findMany.mockResolvedValue(mockPlants);
        mockPrismaService.tmsPlant.count.mockResolvedValue(0);

        // Act
        const result = await datasource.findAll(mockPagingRequest);

        // Assert
        expect(result.data).toHaveLength(0);
        // Prisma ORM harus handle SQL injection dengan parameterized queries
        expect(mockPrismaService.tmsPlant.findMany).toHaveBeenCalledWith({
          where: {
            AND: [
              {
                OR: [
                  {
                    plantNm: { contains: maliciousInput, mode: 'insensitive' },
                  },
                ],
              },
              {},
            ],
          },
          skip: 0,
          take: 10,
          orderBy: undefined,
        });
      });

      it('harus handle XSS attempt di quickSearch', async () => {
        // Arrange
        const mockPlants = [];
        const maliciousInput = "<script>alert('xss')</script>";
        const mockPagingRequest: PagingRequestDto = {
          page: 1,
          limit: 10,
          quickSearch: maliciousInput,
          search: [],
          sort: [],
        };

        mockPrismaService.tmsPlant.findMany.mockResolvedValue(mockPlants);
        mockPrismaService.tmsPlant.count.mockResolvedValue(0);

        // Act
        const result = await datasource.findAll(mockPagingRequest);

        // Assert
        expect(result.data).toHaveLength(0);
        // Pastikan payload disimpan apa adanya tanpa eksekusi
        expect(mockPrismaService.tmsPlant.findMany).toHaveBeenCalledWith({
          where: {
            AND: [
              {
                OR: [
                  {
                    plantNm: { contains: maliciousInput, mode: 'insensitive' },
                  },
                ],
              },
              {},
            ],
          },
          skip: 0,
          take: 10,
          orderBy: undefined,
        });
      });

      it('harus handle input yang sangat besar', async () => {
        // Arrange
        const mockPlants = [];
        const largeInput = 'A'.repeat(10000); // 10K characters
        const mockPagingRequest: PagingRequestDto = {
          page: 1,
          limit: 10,
          quickSearch: largeInput,
          search: [],
          sort: [],
        };

        mockPrismaService.tmsPlant.findMany.mockResolvedValue(mockPlants);
        mockPrismaService.tmsPlant.count.mockResolvedValue(0);

        // Act
        const result = await datasource.findAll(mockPagingRequest);

        // Assert
        expect(result.data).toHaveLength(0);
        expect(mockPrismaService.tmsPlant.findMany).toHaveBeenCalledWith({
          where: {
            AND: [
              {
                OR: [
                  { plantNm: { contains: largeInput, mode: 'insensitive' } },
                ],
              },
              {},
            ],
          },
          skip: 0,
          take: 10,
          orderBy: undefined,
        });
      });
    });
  });

  describe('findById', () => {
    describe('📊 Positive Test Cases', () => {
      it('harus berhasil mendapatkan plant berdasarkan ID', async () => {
        // Arrange
        const plantId = 'PLANT001';
        mockPrismaService.tmsPlant.findUnique.mockResolvedValue(
          mockPlantEntity,
        );

        // Act
        const result = await datasource.findById(plantId);

        // Assert
        expect(result).toEqual(mockPlantEntity);
        expect(mockPrismaService.tmsPlant.findUnique).toHaveBeenCalledWith({
          where: { plantId },
        });
      });
    });

    describe('❌ Negative Test Cases', () => {
      it('harus return null ketika plant tidak ditemukan', async () => {
        // Arrange
        const plantId = 'NONEXISTENT';
        mockPrismaService.tmsPlant.findUnique.mockResolvedValue(null);

        // Act
        const result = await datasource.findById(plantId);

        // Assert
        expect(result).toBeNull();
        expect(mockPrismaService.tmsPlant.findUnique).toHaveBeenCalledWith({
          where: { plantId },
        });
      });

      it('harus throw error ketika database error', async () => {
        // Arrange
        const plantId = 'PLANT001';
        mockPrismaService.tmsPlant.findUnique.mockRejectedValue(
          new Error('Database error'),
        );

        // Act & Assert
        await expect(datasource.findById(plantId)).rejects.toThrow(
          'Database error',
        );
      });
    });

    describe('🛡️ Vulnerability Test Cases', () => {
      it('harus handle SQL injection attempt di plantId', async () => {
        // Arrange
        const maliciousId = "'; DROP TABLE tms_plant; --";
        mockPrismaService.tmsPlant.findUnique.mockResolvedValue(null);

        // Act
        const result = await datasource.findById(maliciousId);

        // Assert
        expect(result).toBeNull();
        expect(mockPrismaService.tmsPlant.findUnique).toHaveBeenCalledWith({
          where: { plantId: maliciousId },
        });
      });
    });
  });

  describe('create', () => {
    describe('📊 Positive Test Cases', () => {
      it('harus berhasil membuat plant baru', async () => {
        // Arrange
        const newPlant = new PlantEntity(
          'PLANT002',
          'COMPANY001',
          'New Plant',
          'admin',
          new Date(),
          'admin',
          new Date(),
        );
        mockPrismaService.tmsPlant.create.mockResolvedValue(newPlant);

        // Act
        const result = await datasource.create(newPlant);

        // Assert
        expect(result).toEqual(newPlant);
        expect(mockPrismaService.tmsPlant.create).toHaveBeenCalledWith({
          data: {
            plantId: newPlant.plantId,
            companyId: newPlant.companyId,
            plantNm: newPlant.plantNm,
            createdBy: newPlant.createdBy,
            createdDt: newPlant.createdDt,
            changedBy: newPlant.changedBy,
            changedDt: newPlant.changedDt,
          },
        });
      });
    });

    describe('❌ Negative Test Cases', () => {
      it('harus throw error ketika create gagal', async () => {
        // Arrange
        const newPlant = new PlantEntity(
          'PLANT002',
          'COMPANY001',
          'New Plant',
          'admin',
          new Date(),
          'admin',
          new Date(),
        );
        mockPrismaService.tmsPlant.create.mockRejectedValue(
          new Error('Create failed'),
        );

        // Act & Assert
        await expect(datasource.create(newPlant)).rejects.toThrow(
          'Create failed',
        );
      });
    });
  });

  describe('update', () => {
    describe('📊 Positive Test Cases', () => {
      it('harus berhasil mengupdate plant', async () => {
        // Arrange
        const updatedPlant = new PlantEntity(
          'PLANT001',
          'COMPANY001',
          'Updated Plant',
          'admin',
          new Date(),
          'admin',
          new Date(),
        );
        mockPrismaService.tmsPlant.update.mockResolvedValue(updatedPlant);

        // Act
        const result = await datasource.update(updatedPlant);

        // Assert
        expect(result).toEqual(updatedPlant);
        expect(mockPrismaService.tmsPlant.update).toHaveBeenCalledWith({
          where: { plantId: updatedPlant.plantId },
          data: {
            plantNm: updatedPlant.plantNm,
            // Sesuai implementasi: hanya plantNm yang diupdate
          },
        });
      });
    });

    describe('❌ Negative Test Cases', () => {
      it('harus throw error ketika update gagal', async () => {
        // Arrange
        const updatedPlant = new PlantEntity(
          'PLANT001',
          'COMPANY001',
          'Updated Plant',
          'admin',
          new Date(),
          'admin',
          new Date(),
        );
        mockPrismaService.tmsPlant.update.mockRejectedValue(
          new Error('Update failed'),
        );

        // Act & Assert
        await expect(datasource.update(updatedPlant)).rejects.toThrow(
          'Update failed',
        );
      });

      it('harus throw NotFoundException ketika plant tidak ditemukan (P2025)', async () => {
        // Arrange
        const updatedPlant = new PlantEntity(
          'NONEXISTENT',
          'COMPANY001',
          'Updated Plant',
          'admin',
          new Date(),
          'admin',
          new Date(),
        );
        const p2025Error = new Error('Record not found') as any;
        p2025Error.code = 'P2025';
        mockPrismaService.tmsPlant.update.mockRejectedValue(p2025Error);

        // Act & Assert
        await expect(datasource.update(updatedPlant)).rejects.toThrow(
          'Plant with id NONEXISTENT not found',
        );
      });
    });
  });

  describe('delete', () => {
    describe('📊 Positive Test Cases', () => {
      it('harus berhasil menghapus plant', async () => {
        // Arrange
        const plantId = 'PLANT001';
        mockPrismaService.tmsPlant.delete.mockResolvedValue(mockPlantEntity);

        // Act
        const result = await datasource.delete(plantId);

        // Assert
        expect(result).toBeUndefined(); // method return void
        expect(mockPrismaService.tmsPlant.delete).toHaveBeenCalledWith({
          where: { plantId },
        });
      });
    });

    describe('❌ Negative Test Cases', () => {
      it('harus throw error ketika delete gagal', async () => {
        // Arrange
        const plantId = 'PLANT001';
        mockPrismaService.tmsPlant.delete.mockRejectedValue(
          new Error('Delete failed'),
        );

        // Act & Assert
        await expect(datasource.delete(plantId)).rejects.toThrow(
          'Delete failed',
        );
      });

      it('harus throw NotFoundException ketika plant tidak ditemukan (P2025)', async () => {
        // Arrange
        const plantId = 'NONEXISTENT';
        const p2025Error = new Error('Record not found') as any;
        p2025Error.code = 'P2025';
        mockPrismaService.tmsPlant.delete.mockRejectedValue(p2025Error);

        // Act & Assert
        await expect(datasource.delete(plantId)).rejects.toThrow(
          'Plant with id NONEXISTENT not found',
        );
      });
    });
  });
});
