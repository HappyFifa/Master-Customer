import { Test, TestingModule } from '@nestjs/testing';
import { PlantRepository } from './PlantRepository';
import { PlantPrismaDatasource } from './datasource/PlantPrismaDatasource';
import { PlantEntity } from '../domain/entity/PlantEntity';
import {
  PagingRequestDto,
  PagingDataResponse,
} from '@/core/domain/DataTransferObject';

describe('PlantRepository', () => {
  let repository: PlantRepository;
  let datasource: jest.Mocked<PlantPrismaDatasource>;

  // Mock data untuk testing
  const mockPlantEntity = new PlantEntity(
    'PLANT001',
    'COMPANY001',
    'Plant Test Factory',
    'admin',
    new Date('2023-01-01'),
    'admin',
    new Date('2023-01-01'),
  );

  const mockPagingResponse: PagingDataResponse<PlantEntity> = {
    data: [mockPlantEntity],
    totalItems: 1,
    currentPage: 1,
    totalPages: 1,
  };

  // Mock datasource object
  const mockDatasource = {
    findAll: jest.fn(),
    findById: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PlantRepository,
        {
          provide: PlantPrismaDatasource,
          useValue: mockDatasource,
        },
      ],
    }).compile();

    repository = module.get<PlantRepository>(PlantRepository);
    datasource = module.get(PlantPrismaDatasource);
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(repository).toBeDefined();
  });

  describe('findAll', () => {
    const mockPagingRequest: PagingRequestDto = {
      page: 1,
      limit: 10,
      quickSearch: '',
      search: [],
      sort: [],
    };

    describe('📊 Positive Test Cases', () => {
      it('harus berhasil memanggil datasource.findAll dengan parameter yang benar', async () => {
        // Arrange
        datasource.findAll.mockResolvedValue(mockPagingResponse);

        // Act
        const result = await repository.findAll(mockPagingRequest);

        // Assert
        expect(datasource.findAll).toHaveBeenCalledWith(mockPagingRequest);
        expect(datasource.findAll).toHaveBeenCalledTimes(1);
        expect(result).toEqual(mockPagingResponse);
      });

      it('harus berhasil memanggil datasource.findAll dengan quickSearch', async () => {
        // Arrange
        const searchRequest: PagingRequestDto = {
          ...mockPagingRequest,
          quickSearch: 'Plant Test',
        };
        datasource.findAll.mockResolvedValue(mockPagingResponse);

        // Act
        const result = await repository.findAll(searchRequest);

        // Assert
        expect(datasource.findAll).toHaveBeenCalledWith(searchRequest);
        expect(result).toEqual(mockPagingResponse);
      });

      it('harus berhasil memanggil datasource.findAll dengan filter paging custom', async () => {
        // Arrange
        const customPagingRequest: PagingRequestDto = {
          page: 2,
          limit: 20,
          quickSearch: 'factory',
          search: [
            {
              field: 'plantNm',
              type: 'string',
              operator: 'contains',
              value: 'test',
            },
          ],
          sort: [{ field: 'plantNm', direction: 'asc' }],
        };
        datasource.findAll.mockResolvedValue(mockPagingResponse);

        // Act
        const result = await repository.findAll(customPagingRequest);

        // Assert
        expect(datasource.findAll).toHaveBeenCalledWith(customPagingRequest);
        expect(result).toEqual(mockPagingResponse);
      });

      it('harus mengembalikan data kosong ketika tidak ada hasil', async () => {
        // Arrange
        const emptyResponse: PagingDataResponse<PlantEntity> = {
          data: [],
          totalItems: 0,
          currentPage: 1,
          totalPages: 0,
        };
        datasource.findAll.mockResolvedValue(emptyResponse);

        // Act
        const result = await repository.findAll(mockPagingRequest);

        // Assert
        expect(result).toEqual(emptyResponse);
        expect(result.data).toHaveLength(0);
      });
    });

    describe('❌ Negative Test Cases', () => {
      it('harus melempar error ketika datasource.findAll gagal', async () => {
        // Arrange
        const errorMessage = 'Database connection failed';
        datasource.findAll.mockRejectedValue(new Error(errorMessage));

        // Act & Assert
        await expect(repository.findAll(mockPagingRequest)).rejects.toThrow(
          errorMessage,
        );
        expect(datasource.findAll).toHaveBeenCalledWith(mockPagingRequest);
      });

      it('harus melempar error ketika datasource.findAll melempar custom error', async () => {
        // Arrange
        const customError = new Error('Custom datasource error');
        customError.name = 'DatasourceError';
        datasource.findAll.mockRejectedValue(customError);

        // Act & Assert
        await expect(repository.findAll(mockPagingRequest)).rejects.toThrow(
          'Custom datasource error',
        );
      });
    });

    describe('🔄 Edge Test Cases', () => {
      it('harus menangani PagingRequestDto dengan nilai undefined', async () => {
        // Arrange
        const requestWithUndefined: PagingRequestDto = {
          page: undefined,
          limit: undefined,
          quickSearch: undefined,
          search: undefined,
          sort: undefined,
        };
        datasource.findAll.mockResolvedValue(mockPagingResponse);

        // Act
        const result = await repository.findAll(requestWithUndefined);

        // Assert
        expect(datasource.findAll).toHaveBeenCalledWith(requestWithUndefined);
        expect(result).toEqual(mockPagingResponse);
      });

      it('harus menangani array kosong untuk search dan sort', async () => {
        // Arrange
        const requestWithEmptyArrays: PagingRequestDto = {
          page: 1,
          limit: 10,
          quickSearch: '',
          search: [],
          sort: [],
        };
        datasource.findAll.mockResolvedValue(mockPagingResponse);

        // Act
        const result = await repository.findAll(requestWithEmptyArrays);

        // Assert
        expect(datasource.findAll).toHaveBeenCalledWith(requestWithEmptyArrays);
        expect(result).toEqual(mockPagingResponse);
      });
    });

    describe('🛡️ Vulnerability Test Cases', () => {
      it('harus meneruskan input berbahaya ke datasource untuk divalidasi', async () => {
        // Arrange
        const maliciousRequest: PagingRequestDto = {
          page: 1,
          limit: 10,
          quickSearch: "'; DROP TABLE tms_plant; --",
          search: [
            {
              field: 'plantNm',
              type: 'string',
              operator: 'contains',
              value: "'; DELETE FROM tms_plant; --",
            },
          ],
          sort: [],
        };
        datasource.findAll.mockResolvedValue(mockPagingResponse);

        // Act
        const result = await repository.findAll(maliciousRequest);

        // Assert
        expect(datasource.findAll).toHaveBeenCalledWith(maliciousRequest);
        expect(result).toEqual(mockPagingResponse);
        // Repository tidak perlu validasi SQL injection karena itu tanggung jawab datasource
      });

      it('harus menangani input dengan karakter spesial', async () => {
        // Arrange
        const specialCharRequest: PagingRequestDto = {
          page: 1,
          limit: 10,
          quickSearch: '<script>alert("xss")</script>',
          search: [
            {
              field: 'plantNm',
              type: 'string',
              operator: 'contains',
              value: '&<>"\'',
            },
          ],
          sort: [],
        };
        datasource.findAll.mockResolvedValue(mockPagingResponse);

        // Act
        const result = await repository.findAll(specialCharRequest);

        // Assert
        expect(datasource.findAll).toHaveBeenCalledWith(specialCharRequest);
        expect(result).toEqual(mockPagingResponse);
      });
    });
  });

  describe('findById', () => {
    const validPlantId = 'PLANT001';

    describe('📊 Positive Test Cases', () => {
      it('harus berhasil memanggil datasource.findById dan mengembalikan plant entity', async () => {
        // Arrange
        datasource.findById.mockResolvedValue(mockPlantEntity);

        // Act
        const result = await repository.findById(validPlantId);

        // Assert
        expect(datasource.findById).toHaveBeenCalledWith(validPlantId);
        expect(datasource.findById).toHaveBeenCalledTimes(1);
        expect(result).toEqual(mockPlantEntity);
      });

      it('harus mengembalikan null ketika plant tidak ditemukan', async () => {
        // Arrange
        datasource.findById.mockResolvedValue(null);

        // Act
        const result = await repository.findById('NONEXISTENT');

        // Assert
        expect(datasource.findById).toHaveBeenCalledWith('NONEXISTENT');
        expect(result).toBeNull();
      });
    });

    describe('❌ Negative Test Cases', () => {
      it('harus melempar error ketika datasource.findById gagal', async () => {
        // Arrange
        const errorMessage = 'Database connection failed';
        datasource.findById.mockRejectedValue(new Error(errorMessage));

        // Act & Assert
        await expect(repository.findById(validPlantId)).rejects.toThrow(
          errorMessage,
        );
        expect(datasource.findById).toHaveBeenCalledWith(validPlantId);
      });
    });

    describe('🔄 Edge Test Cases', () => {
      it('harus menangani ID kosong', async () => {
        // Arrange
        datasource.findById.mockResolvedValue(null);

        // Act
        const result = await repository.findById('');

        // Assert
        expect(datasource.findById).toHaveBeenCalledWith('');
        expect(result).toBeNull();
      });

      it('harus menangani ID dengan whitespace', async () => {
        // Arrange
        const idWithWhitespace = '  PLANT001  ';
        datasource.findById.mockResolvedValue(null);

        // Act
        const result = await repository.findById(idWithWhitespace);

        // Assert
        expect(datasource.findById).toHaveBeenCalledWith(idWithWhitespace);
        expect(result).toBeNull();
      });
    });

    describe('🛡️ Vulnerability Test Cases', () => {
      it('harus meneruskan input berbahaya ke datasource untuk divalidasi', async () => {
        // Arrange
        const maliciousId = "'; DROP TABLE tms_plant; --";
        datasource.findById.mockResolvedValue(null);

        // Act
        const result = await repository.findById(maliciousId);

        // Assert
        expect(datasource.findById).toHaveBeenCalledWith(maliciousId);
        expect(result).toBeNull();
      });

      it('harus menangani UUID format yang tidak valid', async () => {
        // Arrange
        const invalidUuid = 'invalid-uuid-format';
        datasource.findById.mockResolvedValue(null);

        // Act
        const result = await repository.findById(invalidUuid);

        // Assert
        expect(datasource.findById).toHaveBeenCalledWith(invalidUuid);
        expect(result).toBeNull();
      });
    });
  });

  describe('create', () => {
    const newPlantEntity = new PlantEntity(
      'PLANT002',
      'COMPANY001',
      'New Plant Factory',
      'admin',
      new Date('2023-02-01'),
      'admin',
      new Date('2023-02-01'),
    );

    describe('📊 Positive Test Cases', () => {
      it('harus berhasil memanggil datasource.create dan mengembalikan plant entity yang dibuat', async () => {
        // Arrange
        datasource.create.mockResolvedValue(newPlantEntity);

        // Act
        const result = await repository.create(newPlantEntity);

        // Assert
        expect(datasource.create).toHaveBeenCalledWith(newPlantEntity);
        expect(datasource.create).toHaveBeenCalledTimes(1);
        expect(result).toEqual(newPlantEntity);
      });

      it('harus meneruskan semua properti entity ke datasource', async () => {
        // Arrange
        datasource.create.mockResolvedValue(newPlantEntity);

        // Act
        await repository.create(newPlantEntity);

        // Assert
        expect(datasource.create).toHaveBeenCalledWith(
          expect.objectContaining({
            plantId: newPlantEntity.plantId,
            companyId: newPlantEntity.companyId,
            plantNm: newPlantEntity.plantNm,
            createdBy: newPlantEntity.createdBy,
            createdDt: newPlantEntity.createdDt,
            changedBy: newPlantEntity.changedBy,
            changedDt: newPlantEntity.changedDt,
          }),
        );
      });
    });

    describe('❌ Negative Test Cases', () => {
      it('harus melempar error ketika datasource.create gagal', async () => {
        // Arrange
        const errorMessage = 'Create operation failed';
        datasource.create.mockRejectedValue(new Error(errorMessage));

        // Act & Assert
        await expect(repository.create(newPlantEntity)).rejects.toThrow(
          errorMessage,
        );
        expect(datasource.create).toHaveBeenCalledWith(newPlantEntity);
      });

      it('harus melempar ConflictException ketika plant ID sudah ada', async () => {
        // Arrange
        const conflictError = new Error(
          'Duplicate key value violates unique constraint',
        );
        conflictError.name = 'ConflictException';
        datasource.create.mockRejectedValue(conflictError);

        // Act & Assert
        await expect(repository.create(newPlantEntity)).rejects.toThrow(
          'Duplicate key value violates unique constraint',
        );
      });
    });

    describe('🔄 Edge Test Cases', () => {
      it('harus menangani entity dengan nilai minimal yang valid', async () => {
        // Arrange
        const minimalEntity = new PlantEntity(
          'P',
          'COMPANY001',
          'A',
          'u',
          new Date(),
          'u',
          new Date(),
        );
        datasource.create.mockResolvedValue(minimalEntity);

        // Act
        const result = await repository.create(minimalEntity);

        // Assert
        expect(datasource.create).toHaveBeenCalledWith(minimalEntity);
        expect(result).toEqual(minimalEntity);
      });

      it('harus menangani entity dengan tanggal di masa depan', async () => {
        // Arrange
        const futureDate = new Date('2030-01-01');
        const futureEntity = new PlantEntity(
          'PLANT003',
          'COMPANY001',
          'Future Plant',
          'admin',
          futureDate,
          'admin',
          futureDate,
        );
        datasource.create.mockResolvedValue(futureEntity);

        // Act
        const result = await repository.create(futureEntity);

        // Assert
        expect(datasource.create).toHaveBeenCalledWith(futureEntity);
        expect(result).toEqual(futureEntity);
      });
    });

    describe('🛡️ Vulnerability Test Cases', () => {
      it('harus meneruskan input berbahaya ke datasource untuk divalidasi', async () => {
        // Arrange
        const maliciousEntity = new PlantEntity(
          "'; DROP TABLE tms_plant; --",
          'COMPANY001',
          '<script>alert("xss")</script>',
          'admin',
          new Date(),
          'admin',
          new Date(),
        );
        datasource.create.mockResolvedValue(maliciousEntity);

        // Act
        const result = await repository.create(maliciousEntity);

        // Assert
        expect(datasource.create).toHaveBeenCalledWith(maliciousEntity);
        expect(result).toEqual(maliciousEntity);
      });

      it('harus menangani input dengan karakter Unicode yang tidak biasa', async () => {
        // Arrange
        const unicodeEntity = new PlantEntity(
          'PLANT004',
          'COMPANY001',
          '🏭工場 тест завод',
          'admin',
          new Date(),
          'admin',
          new Date(),
        );
        datasource.create.mockResolvedValue(unicodeEntity);

        // Act
        const result = await repository.create(unicodeEntity);

        // Assert
        expect(datasource.create).toHaveBeenCalledWith(unicodeEntity);
        expect(result).toEqual(unicodeEntity);
      });
    });
  });

  describe('update', () => {
    const updatedPlantEntity = new PlantEntity(
      'PLANT001',
      'COMPANY001',
      'Updated Plant Factory',
      'admin',
      new Date('2023-01-01'),
      'updater',
      new Date('2023-03-01'),
    );

    describe('📊 Positive Test Cases', () => {
      it('harus berhasil memanggil datasource.update dan mengembalikan plant entity yang diupdate', async () => {
        // Arrange
        datasource.update.mockResolvedValue(updatedPlantEntity);

        // Act
        const result = await repository.update(updatedPlantEntity);

        // Assert
        expect(datasource.update).toHaveBeenCalledWith(updatedPlantEntity);
        expect(datasource.update).toHaveBeenCalledTimes(1);
        expect(result).toEqual(updatedPlantEntity);
      });

      it('harus meneruskan semua properti entity yang diupdate ke datasource', async () => {
        // Arrange
        datasource.update.mockResolvedValue(updatedPlantEntity);

        // Act
        await repository.update(updatedPlantEntity);

        // Assert
        expect(datasource.update).toHaveBeenCalledWith(
          expect.objectContaining({
            plantId: updatedPlantEntity.plantId,
            companyId: updatedPlantEntity.companyId,
            plantNm: updatedPlantEntity.plantNm,
            createdBy: updatedPlantEntity.createdBy,
            createdDt: updatedPlantEntity.createdDt,
            changedBy: updatedPlantEntity.changedBy,
            changedDt: updatedPlantEntity.changedDt,
          }),
        );
      });
    });

    describe('❌ Negative Test Cases', () => {
      it('harus melempar error ketika datasource.update gagal', async () => {
        // Arrange
        const errorMessage = 'Update operation failed';
        datasource.update.mockRejectedValue(new Error(errorMessage));

        // Act & Assert
        await expect(repository.update(updatedPlantEntity)).rejects.toThrow(
          errorMessage,
        );
        expect(datasource.update).toHaveBeenCalledWith(updatedPlantEntity);
      });

      it('harus melempar NotFoundException ketika plant tidak ditemukan untuk diupdate', async () => {
        // Arrange
        const notFoundError = new Error('Plant with id NONEXISTENT not found');
        notFoundError.name = 'NotFoundException';
        datasource.update.mockRejectedValue(notFoundError);

        // Act & Assert
        await expect(repository.update(updatedPlantEntity)).rejects.toThrow(
          'Plant with id NONEXISTENT not found',
        );
      });
    });

    describe('🔄 Edge Test Cases', () => {
      it('harus menangani update dengan hanya mengubah plantNm', async () => {
        // Arrange
        const partialUpdateEntity = new PlantEntity(
          'PLANT001',
          'COMPANY001',
          'Only Name Changed',
          'admin',
          new Date('2023-01-01'),
          'admin',
          new Date('2023-01-01'),
        );
        datasource.update.mockResolvedValue(partialUpdateEntity);

        // Act
        const result = await repository.update(partialUpdateEntity);

        // Assert
        expect(datasource.update).toHaveBeenCalledWith(partialUpdateEntity);
        expect(result).toEqual(partialUpdateEntity);
      });

      it('harus menangani update dengan tanggal changedDt yang sama dengan createdDt', async () => {
        // Arrange
        const sameDate = new Date('2023-01-01');
        const sameDateEntity = new PlantEntity(
          'PLANT001',
          'COMPANY001',
          'Same Date Update',
          'admin',
          sameDate,
          'admin',
          sameDate,
        );
        datasource.update.mockResolvedValue(sameDateEntity);

        // Act
        const result = await repository.update(sameDateEntity);

        // Assert
        expect(datasource.update).toHaveBeenCalledWith(sameDateEntity);
        expect(result).toEqual(sameDateEntity);
      });
    });

    describe('🛡️ Vulnerability Test Cases', () => {
      it('harus meneruskan input berbahaya ke datasource untuk divalidasi', async () => {
        // Arrange
        const maliciousUpdateEntity = new PlantEntity(
          'PLANT001',
          'COMPANY001',
          "'; UPDATE tms_plant SET plantNm = 'hacked'; --",
          'admin',
          new Date(),
          'admin',
          new Date(),
        );
        datasource.update.mockResolvedValue(maliciousUpdateEntity);

        // Act
        const result = await repository.update(maliciousUpdateEntity);

        // Assert
        expect(datasource.update).toHaveBeenCalledWith(maliciousUpdateEntity);
        expect(result).toEqual(maliciousUpdateEntity);
      });

      it('harus menangani update dengan ID yang berbahaya', async () => {
        // Arrange
        const dangerousIdEntity = new PlantEntity(
          "' OR '1'='1",
          'COMPANY001',
          'Normal Plant Name',
          'admin',
          new Date(),
          'admin',
          new Date(),
        );
        datasource.update.mockResolvedValue(dangerousIdEntity);

        // Act
        const result = await repository.update(dangerousIdEntity);

        // Assert
        expect(datasource.update).toHaveBeenCalledWith(dangerousIdEntity);
        expect(result).toEqual(dangerousIdEntity);
      });
    });
  });

  describe('delete', () => {
    const validPlantId = 'PLANT001';

    describe('📊 Positive Test Cases', () => {
      it('harus berhasil memanggil datasource.delete', async () => {
        // Arrange
        datasource.delete.mockResolvedValue(undefined);

        // Act
        const result = await repository.delete(validPlantId);

        // Assert
        expect(datasource.delete).toHaveBeenCalledWith(validPlantId);
        expect(datasource.delete).toHaveBeenCalledTimes(1);
        expect(result).toBeUndefined();
      });

      it('harus mengembalikan void ketika delete berhasil', async () => {
        // Arrange
        datasource.delete.mockResolvedValue();

        // Act
        const result = await repository.delete(validPlantId);

        // Assert
        expect(result).toBeUndefined();
        expect(typeof result).toBe('undefined');
      });
    });

    describe('❌ Negative Test Cases', () => {
      it('harus melempar error ketika datasource.delete gagal', async () => {
        // Arrange
        const errorMessage = 'Delete operation failed';
        datasource.delete.mockRejectedValue(new Error(errorMessage));

        // Act & Assert
        await expect(repository.delete(validPlantId)).rejects.toThrow(
          errorMessage,
        );
        expect(datasource.delete).toHaveBeenCalledWith(validPlantId);
      });

      it('harus melempar NotFoundException ketika plant tidak ditemukan untuk dihapus', async () => {
        // Arrange
        const notFoundError = new Error('Plant with id NONEXISTENT not found');
        notFoundError.name = 'NotFoundException';
        datasource.delete.mockRejectedValue(notFoundError);

        // Act & Assert
        await expect(repository.delete('NONEXISTENT')).rejects.toThrow(
          'Plant with id NONEXISTENT not found',
        );
      });
    });

    describe('🔄 Edge Test Cases', () => {
      it('harus menangani ID kosong', async () => {
        // Arrange
        const emptyId = '';
        const errorMessage = 'Invalid plant ID';
        datasource.delete.mockRejectedValue(new Error(errorMessage));

        // Act & Assert
        await expect(repository.delete(emptyId)).rejects.toThrow(errorMessage);
        expect(datasource.delete).toHaveBeenCalledWith(emptyId);
      });

      it('harus menangani ID dengan whitespace', async () => {
        // Arrange
        const idWithWhitespace = '  PLANT001  ';
        datasource.delete.mockResolvedValue();

        // Act
        const result = await repository.delete(idWithWhitespace);

        // Assert
        expect(datasource.delete).toHaveBeenCalledWith(idWithWhitespace);
        expect(result).toBeUndefined();
      });
    });

    describe('🛡️ Vulnerability Test Cases', () => {
      it('harus meneruskan input berbahaya ke datasource untuk divalidasi', async () => {
        // Arrange
        const maliciousId = "'; DELETE FROM tms_plant; --";
        const errorMessage = 'Invalid plant ID';
        datasource.delete.mockRejectedValue(new Error(errorMessage));

        // Act & Assert
        await expect(repository.delete(maliciousId)).rejects.toThrow(
          errorMessage,
        );
        expect(datasource.delete).toHaveBeenCalledWith(maliciousId);
      });

      it('harus menangani ID dengan karakter khusus yang berpotensi berbahaya', async () => {
        // Arrange
        const specialCharId = '<>"\'/\\&';
        datasource.delete.mockResolvedValue();

        // Act
        const result = await repository.delete(specialCharId);

        // Assert
        expect(datasource.delete).toHaveBeenCalledWith(specialCharId);
        expect(result).toBeUndefined();
      });
    });
  });

  describe('integration scenarios', () => {
    describe('📊 Positive Integration Test Cases', () => {
      it('harus dapat melakukan operasi CRUD lengkap dalam skenario yang benar', async () => {
        // Arrange
        const testEntity = new PlantEntity(
          'PLANT_INTEGRATION',
          'COMPANY001',
          'Integration Test Plant',
          'admin',
          new Date(),
          'admin',
          new Date(),
        );

        datasource.create.mockResolvedValue(testEntity);
        datasource.findById.mockResolvedValue(testEntity);
        datasource.update.mockResolvedValue(testEntity);
        datasource.delete.mockResolvedValue();

        // Act & Assert - Create
        const createdResult = await repository.create(testEntity);
        expect(createdResult).toEqual(testEntity);

        // Act & Assert - FindById
        const foundResult = await repository.findById(testEntity.plantId);
        expect(foundResult).toEqual(testEntity);

        // Act & Assert - Update
        const updatedResult = await repository.update(testEntity);
        expect(updatedResult).toEqual(testEntity);

        // Act & Assert - Delete
        const deleteResult = await repository.delete(testEntity.plantId);
        expect(deleteResult).toBeUndefined();

        // Verify all methods were called
        expect(datasource.create).toHaveBeenCalledWith(testEntity);
        expect(datasource.findById).toHaveBeenCalledWith(testEntity.plantId);
        expect(datasource.update).toHaveBeenCalledWith(testEntity);
        expect(datasource.delete).toHaveBeenCalledWith(testEntity.plantId);
      });
    });

    describe('❌ Negative Integration Test Cases', () => {
      it('harus menangani kegagalan beruntun dalam operasi CRUD', async () => {
        // Arrange
        const testEntity = new PlantEntity(
          'PLANT_FAIL',
          'COMPANY001',
          'Failing Plant',
          'admin',
          new Date(),
          'admin',
          new Date(),
        );

        const dbError = new Error('Database connection lost');
        datasource.create.mockRejectedValue(dbError);
        datasource.findById.mockRejectedValue(dbError);
        datasource.update.mockRejectedValue(dbError);
        datasource.delete.mockRejectedValue(dbError);

        // Act & Assert - All operations should fail
        await expect(repository.create(testEntity)).rejects.toThrow(
          'Database connection lost',
        );
        await expect(repository.findById(testEntity.plantId)).rejects.toThrow(
          'Database connection lost',
        );
        await expect(repository.update(testEntity)).rejects.toThrow(
          'Database connection lost',
        );
        await expect(repository.delete(testEntity.plantId)).rejects.toThrow(
          'Database connection lost',
        );
      });
    });
  });
});
