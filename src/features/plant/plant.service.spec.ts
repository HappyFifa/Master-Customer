import { Test, TestingModule } from '@nestjs/testing';
import { PlantService } from './plant.service';
import { PlantPagingUsecase } from './domain/usecase/PlantPagingUsecase';
import { PlantCreateUsecase } from './domain/usecase/PlantCreateUsecase';
import { PlantUpdateUsecase } from './domain/usecase/PlantUpdateUsecase';
import { PlantDeleteUsecase } from './domain/usecase/PlantDeleteUsecase';
import { PlantEntity } from './domain/entity/PlantEntity';
import {
  PagingDataResponse,
  PagingRequestDto,
} from 'src/core/domain/DataTransferObject';

describe('MasterPlanService', () => {
  let service: PlantService;
  let pagingUsecase: jest.Mocked<PlantPagingUsecase>;
  let createUsecase: jest.Mocked<PlantCreateUsecase>;
  let updateUsecase: jest.Mocked<PlantUpdateUsecase>;
  let deleteUsecase: jest.Mocked<PlantDeleteUsecase>;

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

  const mockPagingRequest: PagingRequestDto = {
    page: 1,
    limit: 10,
    quickSearch: '',
    search: [],
    sort: [],
  };

  const mockPagingResponse: PagingDataResponse<PlantEntity> = {
    data: [mockPlantEntity],
    totalItems: 1,
    currentPage: 1,
    totalPages: 1,
  };

  // Mock usecase objects
  const mockPagingUsecase = {
    execute: jest.fn(),
  };

  const mockCreateUsecase = {
    execute: jest.fn(),
  };

  const mockUpdateUsecase = {
    execute: jest.fn(),
  };

  const mockDeleteUsecase = {
    execute: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PlantService,
        {
          provide: PlantPagingUsecase,
          useValue: mockPagingUsecase,
        },
        {
          provide: PlantCreateUsecase,
          useValue: mockCreateUsecase,
        },
        {
          provide: PlantUpdateUsecase,
          useValue: mockUpdateUsecase,
        },
        {
          provide: PlantDeleteUsecase,
          useValue: mockDeleteUsecase,
        },
      ],
    }).compile();

    service = module.get<PlantService>(PlantService);
    pagingUsecase = module.get(PlantPagingUsecase);
    createUsecase = module.get(PlantCreateUsecase);
    updateUsecase = module.get(PlantUpdateUsecase);
    deleteUsecase = module.get(PlantDeleteUsecase);
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('paging', () => {
    describe('📊 Positive Test Cases', () => {
      it('harus berhasil memanggil pagingUsecase dan mengembalikan data paging', async () => {
        // Arrange
        mockPagingUsecase.execute.mockResolvedValue(mockPagingResponse);

        // Act
        const result = await service.paging(mockPagingRequest);

        // Assert
        expect(pagingUsecase.execute).toHaveBeenCalledWith(mockPagingRequest);
        expect(pagingUsecase.execute).toHaveBeenCalledTimes(1);
        expect(result).toEqual(mockPagingResponse);
      });

      it('harus berhasil dengan request paging yang memiliki filter kompleks', async () => {
        // Arrange
        const complexRequest: PagingRequestDto = {
          page: 2,
          limit: 25,
          quickSearch: 'factory',
          search: [
            {
              field: 'plantNm',
              type: 'string',
              value: 'Test',
              operator: 'like',
            },
          ],
          sort: [{ field: 'createdDt', direction: 'desc' }],
        };
        mockPagingUsecase.execute.mockResolvedValue(mockPagingResponse);

        // Act
        const result = await service.paging(complexRequest);

        // Assert
        expect(pagingUsecase.execute).toHaveBeenCalledWith(complexRequest);
        expect(result).toEqual(mockPagingResponse);
      });

      it('harus berhasil menangani request dengan data kosong', async () => {
        // Arrange
        const emptyResponse: PagingDataResponse<PlantEntity> = {
          data: [],
          totalItems: 0,
          currentPage: 1,
          totalPages: 0,
        };
        mockPagingUsecase.execute.mockResolvedValue(emptyResponse);

        // Act
        const result = await service.paging(mockPagingRequest);

        // Assert
        expect(pagingUsecase.execute).toHaveBeenCalledWith(mockPagingRequest);
        expect(result).toEqual(emptyResponse);
        expect(result.data).toHaveLength(0);
      });

      it('harus berhasil dengan large dataset pagination', async () => {
        // Arrange
        const largeDatasetResponse: PagingDataResponse<PlantEntity> = {
          data: Array.from(
            { length: 1000 },
            (_, i) =>
              new PlantEntity(
                `PLANT${String(i + 1).padStart(3, '0')}`,
                'COMPANY001',
                `Plant Factory ${i + 1}`,
                'admin',
                new Date(),
                'admin',
                new Date(),
              ),
          ),
          totalItems: 10000,
          currentPage: 1,
          totalPages: 10,
        };
        mockPagingUsecase.execute.mockResolvedValue(largeDatasetResponse);

        // Act
        const result = await service.paging(mockPagingRequest);

        // Assert
        expect(result.data).toHaveLength(1000);
        expect(result.totalItems).toBe(10000);
      });
    });

    describe('❌ Negative Test Cases', () => {
      it('harus melempar error ketika pagingUsecase gagal', async () => {
        // Arrange
        const error = new Error('Database connection failed');
        mockPagingUsecase.execute.mockRejectedValue(error);

        // Act & Assert
        await expect(service.paging(mockPagingRequest)).rejects.toThrow(
          'Database connection failed',
        );
        expect(pagingUsecase.execute).toHaveBeenCalledWith(mockPagingRequest);
      });

      it('harus menangani internal server error dari usecase', async () => {
        // Arrange
        const internalError = new Error('Internal server error');
        internalError.name = 'InternalServerError';
        mockPagingUsecase.execute.mockRejectedValue(internalError);

        // Act & Assert
        await expect(service.paging(mockPagingRequest)).rejects.toThrow(
          'Internal server error',
        );
      });

      it('harus menangani timeout error', async () => {
        // Arrange
        const timeoutError = new Error('Request timeout');
        timeoutError.name = 'TimeoutError';
        mockPagingUsecase.execute.mockRejectedValue(timeoutError);

        // Act & Assert
        await expect(service.paging(mockPagingRequest)).rejects.toThrow(
          'Request timeout',
        );
      });
    });

    describe('🔄 Edge Test Cases', () => {
      it('harus menangani request dengan limit maksimum', async () => {
        // Arrange
        const maxLimitRequest: PagingRequestDto = {
          page: 1,
          limit: Number.MAX_SAFE_INTEGER,
          quickSearch: '',
          search: [],
          sort: [],
        };
        mockPagingUsecase.execute.mockResolvedValue(mockPagingResponse);

        // Act
        const result = await service.paging(maxLimitRequest);

        // Assert
        expect(pagingUsecase.execute).toHaveBeenCalledWith(maxLimitRequest);
        expect(result).toEqual(mockPagingResponse);
      });

      it('harus menangani request dengan page number yang sangat besar', async () => {
        // Arrange
        const hugePage: PagingRequestDto = {
          page: 999999,
          limit: 10,
          quickSearch: '',
          search: [],
          sort: [],
        };
        const emptyResponse: PagingDataResponse<PlantEntity> = {
          data: [],
          totalItems: 100,
          currentPage: 999999,
          totalPages: 10,
        };
        mockPagingUsecase.execute.mockResolvedValue(emptyResponse);

        // Act
        const result = await service.paging(hugePage);

        // Assert
        expect(result.data).toHaveLength(0);
        expect(result.currentPage).toBe(999999);
      });

      it('harus menangani request dengan search array yang sangat panjang', async () => {
        // Arrange
        const longSearchRequest: PagingRequestDto = {
          page: 1,
          limit: 10,
          quickSearch: '',
          search: Array.from({ length: 1000 }, (_, i) => ({
            field: `field${i}`,
            type: 'string',
            value: `value${i}`,
            operator: 'eq',
          })),
          sort: [],
        };
        mockPagingUsecase.execute.mockResolvedValue(mockPagingResponse);

        // Act
        const result = await service.paging(longSearchRequest);

        // Assert
        expect(pagingUsecase.execute).toHaveBeenCalledWith(longSearchRequest);
        expect(result).toEqual(mockPagingResponse);
      });
    });

    describe('🛡️ Vulnerability Test Cases', () => {
      it('harus menangani input dengan SQL injection attempt dalam quickSearch', async () => {
        // Arrange
        const sqlInjectionRequest: PagingRequestDto = {
          page: 1,
          limit: 10,
          quickSearch: "'; DROP TABLE plants; --",
          search: [],
          sort: [],
        };
        mockPagingUsecase.execute.mockResolvedValue(mockPagingResponse);

        // Act
        const result = await service.paging(sqlInjectionRequest);

        // Assert
        expect(pagingUsecase.execute).toHaveBeenCalledWith(sqlInjectionRequest);
        expect(result).toEqual(mockPagingResponse);
      });

      it('harus menangani XSS attempt dalam search filters', async () => {
        // Arrange
        const xssRequest: PagingRequestDto = {
          page: 1,
          limit: 10,
          quickSearch: '',
          search: [
            {
              field: 'plantNm',
              type: 'string',
              value: '<script>alert("XSS")</script>',
              operator: 'like',
            },
          ],
          sort: [],
        };
        mockPagingUsecase.execute.mockResolvedValue(mockPagingResponse);

        // Act
        const result = await service.paging(xssRequest);

        // Assert
        expect(pagingUsecase.execute).toHaveBeenCalledWith(xssRequest);
        expect(result).toEqual(mockPagingResponse);
      });

      it('harus menangani NoSQL injection attempt dalam search', async () => {
        // Arrange
        const nosqlRequest: PagingRequestDto = {
          page: 1,
          limit: 10,
          quickSearch: '',
          search: [
            {
              field: 'plantNm',
              type: 'string',
              value: '{"$ne": null}',
              operator: 'eq',
            },
          ],
          sort: [],
        };
        mockPagingUsecase.execute.mockResolvedValue(mockPagingResponse);

        // Act
        const result = await service.paging(nosqlRequest);

        // Assert
        expect(pagingUsecase.execute).toHaveBeenCalledWith(nosqlRequest);
        expect(result).toEqual(mockPagingResponse);
      });

      it('harus menangani LDAP injection attempt', async () => {
        // Arrange
        const ldapRequest: PagingRequestDto = {
          page: 1,
          limit: 10,
          quickSearch: 'admin)(|(password=*))',
          search: [],
          sort: [],
        };
        mockPagingUsecase.execute.mockResolvedValue(mockPagingResponse);

        // Act
        const result = await service.paging(ldapRequest);

        // Assert
        expect(pagingUsecase.execute).toHaveBeenCalledWith(ldapRequest);
        expect(result).toEqual(mockPagingResponse);
      });

      it('harus menangani Unicode exploitation attempt', async () => {
        // Arrange
        const unicodeRequest: PagingRequestDto = {
          page: 1,
          limit: 10,
          quickSearch: '\u0000\u001F\u007F\uFEFF',
          search: [],
          sort: [],
        };
        mockPagingUsecase.execute.mockResolvedValue(mockPagingResponse);

        // Act
        const result = await service.paging(unicodeRequest);

        // Assert
        expect(pagingUsecase.execute).toHaveBeenCalledWith(unicodeRequest);
        expect(result).toEqual(mockPagingResponse);
      });

      it('harus menangani buffer overflow attempt dengan string yang sangat panjang', async () => {
        // Arrange
        const overflowRequest: PagingRequestDto = {
          page: 1,
          limit: 10,
          quickSearch: 'A'.repeat(1000000),
          search: [],
          sort: [],
        };
        mockPagingUsecase.execute.mockResolvedValue(mockPagingResponse);

        // Act
        const result = await service.paging(overflowRequest);

        // Assert
        expect(pagingUsecase.execute).toHaveBeenCalledWith(overflowRequest);
        expect(result).toEqual(mockPagingResponse);
      });
    });
  });

  describe('create', () => {
    describe('📊 Positive Test Cases', () => {
      it('harus berhasil memanggil createUsecase dan mengembalikan plant entity yang dibuat', async () => {
        // Arrange
        mockCreateUsecase.execute.mockResolvedValue(mockPlantEntity);

        // Act
        const result = await service.create(mockPlantEntity);

        // Assert
        expect(createUsecase.execute).toHaveBeenCalledWith(mockPlantEntity);
        expect(createUsecase.execute).toHaveBeenCalledTimes(1);
        expect(result).toEqual(mockPlantEntity);
      });

      it('harus berhasil dengan plant entity yang memiliki data lengkap', async () => {
        // Arrange
        const completeEntity = new PlantEntity(
          'PLANT002',
          'COMPANY001',
          'Complete Plant Factory with Long Name',
          'system_admin',
          new Date('2023-01-01T10:00:00Z'),
          'system_admin',
          new Date('2023-01-01T10:00:00Z'),
        );
        mockCreateUsecase.execute.mockResolvedValue(completeEntity);

        // Act
        const result = await service.create(completeEntity);

        // Assert
        expect(createUsecase.execute).toHaveBeenCalledWith(completeEntity);
        expect(result).toEqual(completeEntity);
      });

      it('harus berhasil membuat multiple plant entities secara berurutan', async () => {
        // Arrange
        const entity1 = new PlantEntity(
          'PLANT001',
          'COMPANY001',
          'Plant 1',
          'admin',
          new Date(),
          'admin',
          new Date(),
        );
        const entity2 = new PlantEntity(
          'PLANT002',
          'COMPANY001',
          'Plant 2',
          'admin',
          new Date(),
          'admin',
          new Date(),
        );

        mockCreateUsecase.execute.mockImplementation((entity) =>
          Promise.resolve(entity),
        );

        // Act
        const result1 = await service.create(entity1);
        const result2 = await service.create(entity2);

        // Assert
        expect(result1).toEqual(entity1);
        expect(result2).toEqual(entity2);
        expect(createUsecase.execute).toHaveBeenCalledTimes(2);
      });
    });

    describe('❌ Negative Test Cases', () => {
      it('harus melempar error ketika createUsecase gagal', async () => {
        // Arrange
        const error = new Error('Failed to create plant');
        mockCreateUsecase.execute.mockRejectedValue(error);

        // Act & Assert
        await expect(service.create(mockPlantEntity)).rejects.toThrow(
          'Failed to create plant',
        );
        expect(createUsecase.execute).toHaveBeenCalledWith(mockPlantEntity);
      });

      it('harus menangani duplicate key error', async () => {
        // Arrange
        const duplicateError = new Error('Duplicate key error');
        duplicateError.name = 'DuplicateKeyError';
        mockCreateUsecase.execute.mockRejectedValue(duplicateError);

        // Act & Assert
        await expect(service.create(mockPlantEntity)).rejects.toThrow(
          'Duplicate key error',
        );
      });

      it('harus menangani validation error dari usecase', async () => {
        // Arrange
        const validationError = new Error('Validation failed');
        validationError.name = 'ValidationError';
        mockCreateUsecase.execute.mockRejectedValue(validationError);

        // Act & Assert
        await expect(service.create(mockPlantEntity)).rejects.toThrow(
          'Validation failed',
        );
      });
    });

    describe('🔄 Edge Test Cases', () => {
      it('harus menangani entity dengan nilai minimal', async () => {
        // Arrange
        const minimalEntity = new PlantEntity(
          'A',
          'COMPANY001',
          'A',
          'a',
          new Date(0),
          'a',
          new Date(0),
        );
        mockCreateUsecase.execute.mockResolvedValue(minimalEntity);

        // Act
        const result = await service.create(minimalEntity);

        // Assert
        expect(createUsecase.execute).toHaveBeenCalledWith(minimalEntity);
        expect(result).toEqual(minimalEntity);
      });

      it('harus menangani entity dengan nama yang sangat panjang', async () => {
        // Arrange
        const longNameEntity = new PlantEntity(
          'PLANT003',
          'COMPANY001',
          'A'.repeat(1000),
          'admin',
          new Date(),
          'admin',
          new Date(),
        );
        mockCreateUsecase.execute.mockResolvedValue(longNameEntity);

        // Act
        const result = await service.create(longNameEntity);

        // Assert
        expect(result.plantNm).toHaveLength(1000);
      });

      it('harus menangani entity dengan tanggal di masa depan yang jauh', async () => {
        // Arrange
        const futureDate = new Date('2099-12-31T23:59:59Z');
        const futureEntity = new PlantEntity(
          'PLANT004',
          'COMPANY001',
          'Future Plant',
          'admin',
          futureDate,
          'admin',
          futureDate,
        );
        mockCreateUsecase.execute.mockResolvedValue(futureEntity);

        // Act
        const result = await service.create(futureEntity);

        // Assert
        expect(result.createdDt).toEqual(futureDate);
      });
    });

    describe('🛡️ Vulnerability Test Cases', () => {
      it('harus menangani SQL injection attempt dalam plant_id', async () => {
        // Arrange
        const sqlEntity = new PlantEntity(
          "'; DROP TABLE plants; --",
          'COMPANY001',
          'Normal Plant Name',
          'admin',
          new Date(),
          'admin',
          new Date(),
        );
        mockCreateUsecase.execute.mockResolvedValue(sqlEntity);

        // Act
        const result = await service.create(sqlEntity);

        // Assert
        expect(createUsecase.execute).toHaveBeenCalledWith(sqlEntity);
        expect(result).toEqual(sqlEntity);
      });

      it('harus menangani XSS attempt dalam plant_nm', async () => {
        // Arrange
        const xssEntity = new PlantEntity(
          'PLANT005',
          'COMPANY001',
          '<script>alert("XSS")</script>',
          'admin',
          new Date(),
          'admin',
          new Date(),
        );
        mockCreateUsecase.execute.mockResolvedValue(xssEntity);

        // Act
        const result = await service.create(xssEntity);

        // Assert
        expect(createUsecase.execute).toHaveBeenCalledWith(xssEntity);
        expect(result).toEqual(xssEntity);
      });

      it('harus menangani command injection attempt', async () => {
        // Arrange
        const commandEntity = new PlantEntity(
          'PLANT006',
          'COMPANY001',
          'Plant; rm -rf /',
          'admin; cat /etc/passwd',
          new Date(),
          'admin',
          new Date(),
        );
        mockCreateUsecase.execute.mockResolvedValue(commandEntity);

        // Act
        const result = await service.create(commandEntity);

        // Assert
        expect(createUsecase.execute).toHaveBeenCalledWith(commandEntity);
        expect(result).toEqual(commandEntity);
      });

      it('harus menangani path traversal attempts', async () => {
        // Arrange
        const pathEntity = new PlantEntity(
          'PLANT007',
          'COMPANY001',
          '../../../etc/passwd',
          '..\\windows\\system32',
          new Date(),
          'admin',
          new Date(),
        );
        mockCreateUsecase.execute.mockResolvedValue(pathEntity);

        // Act
        const result = await service.create(pathEntity);

        // Assert
        expect(createUsecase.execute).toHaveBeenCalledWith(pathEntity);
        expect(result).toEqual(pathEntity);
      });

      it('harus menangani NoSQL injection attempt', async () => {
        // Arrange
        const nosqlEntity = new PlantEntity(
          'PLANT008',
          'COMPANY001',
          '{"$ne": null}',
          '{\"$gt\": \"\"}',
          new Date(),
          'admin',
          new Date(),
        );
        mockCreateUsecase.execute.mockResolvedValue(nosqlEntity);

        // Act
        const result = await service.create(nosqlEntity);

        // Assert
        expect(createUsecase.execute).toHaveBeenCalledWith(nosqlEntity);
        expect(result).toEqual(nosqlEntity);
      });

      it('harus menangani LDAP injection attempt', async () => {
        // Arrange
        const ldapEntity = new PlantEntity(
          'PLANT009',
          'COMPANY001',
          'admin)(|(password=*))',
          '*()(uid=*',
          new Date(),
          'admin',
          new Date(),
        );
        mockCreateUsecase.execute.mockResolvedValue(ldapEntity);

        // Act
        const result = await service.create(ldapEntity);

        // Assert
        expect(createUsecase.execute).toHaveBeenCalledWith(ldapEntity);
        expect(result).toEqual(ldapEntity);
      });
    });
  });

  describe('update', () => {
    describe('📊 Positive Test Cases', () => {
      it('harus berhasil memanggil updateUsecase dan mengembalikan plant entity yang diupdate', async () => {
        // Arrange
        const updatedEntity = new PlantEntity(
          'PLANT001',
          'COMPANY001',
          'Updated Plant Factory',
          'admin',
          new Date(),
          'updater',
          new Date(),
        );
        mockUpdateUsecase.execute.mockResolvedValue(updatedEntity);

        // Act
        const result = await service.update(updatedEntity);

        // Assert
        expect(updateUsecase.execute).toHaveBeenCalledWith(updatedEntity);
        expect(updateUsecase.execute).toHaveBeenCalledTimes(1);
        expect(result).toEqual(updatedEntity);
      });

      it('harus berhasil update dengan partial data changes', async () => {
        // Arrange
        const partialUpdate = new PlantEntity(
          'PLANT001',
          'COMPANY001',
          'Partially Updated Plant',
          'admin',
          new Date(),
          'partial_updater',
          new Date(),
        );
        mockUpdateUsecase.execute.mockResolvedValue(partialUpdate);

        // Act
        const result = await service.update(partialUpdate);

        // Assert
        expect(updateUsecase.execute).toHaveBeenCalledWith(partialUpdate);
        expect(result).toEqual(partialUpdate);
      });

      it('harus berhasil update multiple fields sekaligus', async () => {
        // Arrange
        const multiFieldUpdate = new PlantEntity(
          'PLANT001',
          'COMPANY001',
          'Multi Field Updated Plant Factory Name',
          'new_admin_user',
          new Date(),
          'multi_field_updater',
          new Date(),
        );
        mockUpdateUsecase.execute.mockResolvedValue(multiFieldUpdate);

        // Act
        const result = await service.update(multiFieldUpdate);

        // Assert
        expect(result.plantNm).toBe('Multi Field Updated Plant Factory Name');
        expect(result.createdBy).toBe('new_admin_user');
        expect(result.changedBy).toBe('multi_field_updater');
      });
    });

    describe('❌ Negative Test Cases', () => {
      it('harus melempar error ketika updateUsecase gagal', async () => {
        // Arrange
        const error = new Error('Failed to update plant');
        mockUpdateUsecase.execute.mockRejectedValue(error);

        // Act & Assert
        await expect(service.update(mockPlantEntity)).rejects.toThrow(
          'Failed to update plant',
        );
        expect(updateUsecase.execute).toHaveBeenCalledWith(mockPlantEntity);
      });

      it('harus menangani not found error', async () => {
        // Arrange
        const notFoundError = new Error('Plant not found');
        notFoundError.name = 'NotFoundError';
        mockUpdateUsecase.execute.mockRejectedValue(notFoundError);

        // Act & Assert
        await expect(service.update(mockPlantEntity)).rejects.toThrow(
          'Plant not found',
        );
      });

      it('harus menangani concurrent modification error', async () => {
        // Arrange
        const concurrencyError = new Error('Concurrent modification detected');
        concurrencyError.name = 'ConcurrencyError';
        mockUpdateUsecase.execute.mockRejectedValue(concurrencyError);

        // Act & Assert
        await expect(service.update(mockPlantEntity)).rejects.toThrow(
          'Concurrent modification detected',
        );
      });
    });

    describe('🔄 Edge Test Cases', () => {
      it('harus menangani update dengan data yang sama (no changes)', async () => {
        // Arrange
        const sameEntity = new PlantEntity(
          mockPlantEntity.plantId,
          mockPlantEntity.companyId,
          mockPlantEntity.plantNm,
          mockPlantEntity.createdBy,
          mockPlantEntity.createdDt,
          mockPlantEntity.changedBy,
          mockPlantEntity.changedDt,
        );
        mockUpdateUsecase.execute.mockResolvedValue(sameEntity);

        // Act
        const result = await service.update(sameEntity);

        // Assert
        expect(updateUsecase.execute).toHaveBeenCalledWith(sameEntity);
        expect(result).toEqual(sameEntity);
      });

      it('harus menangani update dengan timestamp yang mundur', async () => {
        // Arrange
        const backwardTimeEntity = new PlantEntity(
          'PLANT001',
          'COMPANY001',
          'Backward Time Plant',
          'admin',
          new Date('2023-01-01'),
          'admin',
          new Date('2022-01-01'), // Tanggal mundur
        );
        mockUpdateUsecase.execute.mockResolvedValue(backwardTimeEntity);

        // Act
        const result = await service.update(backwardTimeEntity);

        // Assert
        expect(result.changedDt).toEqual(new Date('2022-01-01'));
      });

      it('harus menangani update dengan ID yang mengandung karakter khusus', async () => {
        // Arrange
        const specialIdEntity = new PlantEntity(
          'PLANT-001_@#$%',
          'COMPANY001',
          'Special ID Plant',
          'admin',
          new Date(),
          'admin',
          new Date(),
        );
        mockUpdateUsecase.execute.mockResolvedValue(specialIdEntity);

        // Act
        const result = await service.update(specialIdEntity);

        // Assert
        expect(result.plantId).toBe('PLANT-001_@#$%');
      });
    });

    describe('🛡️ Vulnerability Test Cases', () => {
      it('harus menangani SQL injection attempt dalam update', async () => {
        // Arrange
        const sqlEntity = new PlantEntity(
          'PLANT001',
          'COMPANY001',
          "Plant'; UPDATE plants SET deleted=true; --",
          'admin',
          new Date(),
          'admin',
          new Date(),
        );
        mockUpdateUsecase.execute.mockResolvedValue(sqlEntity);

        // Act
        const result = await service.update(sqlEntity);

        // Assert
        expect(updateUsecase.execute).toHaveBeenCalledWith(sqlEntity);
        expect(result).toEqual(sqlEntity);
      });

      it('harus menangani XSS attempt dalam update', async () => {
        // Arrange
        const xssEntity = new PlantEntity(
          'PLANT001',
          'COMPANY001',
          '<img src=x onerror=alert("XSS")>',
          'admin',
          new Date(),
          'admin',
          new Date(),
        );
        mockUpdateUsecase.execute.mockResolvedValue(xssEntity);

        // Act
        const result = await service.update(xssEntity);

        // Assert
        expect(updateUsecase.execute).toHaveBeenCalledWith(xssEntity);
        expect(result).toEqual(xssEntity);
      });

      it('harus menangani command injection attempt dalam update', async () => {
        // Arrange
        const commandEntity = new PlantEntity(
          'PLANT001',
          'COMPANY001',
          'Plant `rm -rf /`',
          'admin && whoami',
          new Date(),
          'admin',
          new Date(),
        );
        mockUpdateUsecase.execute.mockResolvedValue(commandEntity);

        // Act
        const result = await service.update(commandEntity);

        // Assert
        expect(updateUsecase.execute).toHaveBeenCalledWith(commandEntity);
        expect(result).toEqual(commandEntity);
      });

      it('harus menangani LDAP injection attempt dalam update', async () => {
        // Arrange
        const ldapEntity = new PlantEntity(
          'PLANT001',
          'COMPANY001',
          'admin)(|(password=*))',
          '*()(uid=*',
          new Date(),
          'admin',
          new Date(),
        );
        mockUpdateUsecase.execute.mockResolvedValue(ldapEntity);

        // Act
        const result = await service.update(ldapEntity);

        // Assert
        expect(updateUsecase.execute).toHaveBeenCalledWith(ldapEntity);
        expect(result).toEqual(ldapEntity);
      });

      it('harus menangani Unicode exploitation attempt dalam update', async () => {
        // Arrange
        const unicodeEntity = new PlantEntity(
          'PLANT001',
          'COMPANY001',
          '\u0000\u001F\u007F\uFEFF Plant Name',
          'admin\u200B',
          new Date(),
          'admin',
          new Date(),
        );
        mockUpdateUsecase.execute.mockResolvedValue(unicodeEntity);

        // Act
        const result = await service.update(unicodeEntity);

        // Assert
        expect(updateUsecase.execute).toHaveBeenCalledWith(unicodeEntity);
        expect(result).toEqual(unicodeEntity);
      });

      it('harus menangani serialization attack attempt', async () => {
        // Arrange
        const serializationEntity = new PlantEntity(
          'PLANT001',
          'COMPANY001',
          'O:8:"stdClass":1:{s:4:"exec";s:10:"rm -rf /";}',
          'admin',
          new Date(),
          'admin',
          new Date(),
        );
        mockUpdateUsecase.execute.mockResolvedValue(serializationEntity);

        // Act
        const result = await service.update(serializationEntity);

        // Assert
        expect(updateUsecase.execute).toHaveBeenCalledWith(serializationEntity);
        expect(result).toEqual(serializationEntity);
      });
    });
  });

  describe('delete', () => {
    describe('📊 Positive Test Cases', () => {
      it('harus berhasil memanggil deleteUsecase untuk menghapus plant', async () => {
        // Arrange
        const plantId = 'PLANT001';
        mockDeleteUsecase.execute.mockResolvedValue(undefined);

        // Act
        const result = await service.delete(plantId);

        // Assert
        expect(deleteUsecase.execute).toHaveBeenCalledWith(plantId);
        expect(deleteUsecase.execute).toHaveBeenCalledTimes(1);
        expect(result).toBeUndefined();
      });

      it('harus berhasil delete plant dengan ID yang valid', async () => {
        // Arrange
        const validId = 'PLANT_VALID_001';
        mockDeleteUsecase.execute.mockResolvedValue(undefined);

        // Act
        await service.delete(validId);

        // Assert
        expect(deleteUsecase.execute).toHaveBeenCalledWith(validId);
      });

      it('harus berhasil delete multiple plants secara berurutan', async () => {
        // Arrange
        const ids = ['PLANT001', 'PLANT002', 'PLANT003'];
        mockDeleteUsecase.execute.mockResolvedValue(undefined);

        // Act
        for (const id of ids) {
          await service.delete(id);
        }

        // Assert
        expect(deleteUsecase.execute).toHaveBeenCalledTimes(3);
        ids.forEach((id, index) => {
          expect(deleteUsecase.execute).toHaveBeenNthCalledWith(index + 1, id);
        });
      });
    });

    describe('❌ Negative Test Cases', () => {
      it('harus melempar error ketika deleteUsecase gagal', async () => {
        // Arrange
        const plantId = 'PLANT001';
        const error = new Error('Failed to delete plant');
        mockDeleteUsecase.execute.mockRejectedValue(error);

        // Act & Assert
        await expect(service.delete(plantId)).rejects.toThrow(
          'Failed to delete plant',
        );
        expect(deleteUsecase.execute).toHaveBeenCalledWith(plantId);
      });

      it('harus menangani not found error saat delete', async () => {
        // Arrange
        const nonExistentId = 'PLANT_NOT_EXISTS';
        const notFoundError = new Error('Plant not found');
        notFoundError.name = 'NotFoundError';
        mockDeleteUsecase.execute.mockRejectedValue(notFoundError);

        // Act & Assert
        await expect(service.delete(nonExistentId)).rejects.toThrow(
          'Plant not found',
        );
      });

      it('harus menangani foreign key constraint error', async () => {
        // Arrange
        const constraintId = 'PLANT_WITH_REFERENCES';
        const constraintError = new Error('Foreign key constraint violation');
        constraintError.name = 'ForeignKeyConstraintError';
        mockDeleteUsecase.execute.mockRejectedValue(constraintError);

        // Act & Assert
        await expect(service.delete(constraintId)).rejects.toThrow(
          'Foreign key constraint violation',
        );
      });

      it('harus menangani database connection error', async () => {
        // Arrange
        const plantId = 'PLANT001';
        const dbError = new Error('Database connection lost');
        dbError.name = 'DatabaseConnectionError';
        mockDeleteUsecase.execute.mockRejectedValue(dbError);

        // Act & Assert
        await expect(service.delete(plantId)).rejects.toThrow(
          'Database connection lost',
        );
      });
    });

    describe('🔄 Edge Test Cases', () => {
      it('harus menangani delete dengan ID kosong string', async () => {
        // Arrange
        const emptyId = '';
        mockDeleteUsecase.execute.mockResolvedValue(undefined);

        // Act
        await service.delete(emptyId);

        // Assert
        expect(deleteUsecase.execute).toHaveBeenCalledWith(emptyId);
      });

      it('harus menangani delete dengan ID yang sangat panjang', async () => {
        // Arrange
        const longId = 'PLANT_' + 'A'.repeat(1000);
        mockDeleteUsecase.execute.mockResolvedValue(undefined);

        // Act
        await service.delete(longId);

        // Assert
        expect(deleteUsecase.execute).toHaveBeenCalledWith(longId);
      });

      it('harus menangani delete dengan ID yang mengandung whitespace', async () => {
        // Arrange
        const whitespaceId = '  PLANT 001  ';
        mockDeleteUsecase.execute.mockResolvedValue(undefined);

        // Act
        await service.delete(whitespaceId);

        // Assert
        expect(deleteUsecase.execute).toHaveBeenCalledWith(whitespaceId);
      });

      it('harus menangani delete dengan ID yang mengandung karakter Unicode', async () => {
        // Arrange
        const unicodeId = 'PLANT_植物_001_🏭';
        mockDeleteUsecase.execute.mockResolvedValue(undefined);

        // Act
        await service.delete(unicodeId);

        // Assert
        expect(deleteUsecase.execute).toHaveBeenCalledWith(unicodeId);
      });
    });

    describe('🛡️ Vulnerability Test Cases', () => {
      it('harus menangani SQL injection attempt dalam plant ID', async () => {
        // Arrange
        const sqlId = "PLANT001'; DROP TABLE plants; --";
        mockDeleteUsecase.execute.mockResolvedValue(undefined);

        // Act
        await service.delete(sqlId);

        // Assert
        expect(deleteUsecase.execute).toHaveBeenCalledWith(sqlId);
      });

      it('harus menangani command injection attempt dalam ID', async () => {
        // Arrange
        const commandId = 'PLANT001; rm -rf /';
        mockDeleteUsecase.execute.mockResolvedValue(undefined);

        // Act
        await service.delete(commandId);

        // Assert
        expect(deleteUsecase.execute).toHaveBeenCalledWith(commandId);
      });

      it('harus menangani path traversal attempt dalam ID', async () => {
        // Arrange
        const pathId = '../../../etc/passwd';
        mockDeleteUsecase.execute.mockResolvedValue(undefined);

        // Act
        await service.delete(pathId);

        // Assert
        expect(deleteUsecase.execute).toHaveBeenCalledWith(pathId);
      });

      it('harus menangani NoSQL injection attempt dalam ID', async () => {
        // Arrange
        const nosqlId = '{"$ne": null}';
        mockDeleteUsecase.execute.mockResolvedValue(undefined);

        // Act
        await service.delete(nosqlId);

        // Assert
        expect(deleteUsecase.execute).toHaveBeenCalledWith(nosqlId);
      });

      it('harus menangani LDAP injection attempt dalam ID', async () => {
        // Arrange
        const ldapId = 'admin)(|(password=*))';
        mockDeleteUsecase.execute.mockResolvedValue(undefined);

        // Act
        await service.delete(ldapId);

        // Assert
        expect(deleteUsecase.execute).toHaveBeenCalledWith(ldapId);
      });

      it('harus menangani XML/XXE injection attempt dalam ID', async () => {
        // Arrange
        const xmlId =
          '<?xml version="1.0"?><!DOCTYPE foo [<!ENTITY xxe SYSTEM "file:///etc/passwd">]><foo>&xxe;</foo>';
        mockDeleteUsecase.execute.mockResolvedValue(undefined);

        // Act
        await service.delete(xmlId);

        // Assert
        expect(deleteUsecase.execute).toHaveBeenCalledWith(xmlId);
      });
    });
  });

  describe('integration scenarios', () => {
    describe('📊 Positive Integration Cases', () => {
      it('harus berhasil menjalankan operasi CRUD lengkap secara berurutan', async () => {
        // Arrange
        const newEntity = new PlantEntity(
          'PLANT_CRUD',
          'COMPANY001',
          'CRUD Test Plant',
          'admin',
          new Date(),
          'admin',
          new Date(),
        );
        const updatedEntity = new PlantEntity(
          'PLANT_CRUD',
          'COMPANY001',
          'Updated CRUD Test Plant',
          'admin',
          new Date(),
          'updater',
          new Date(),
        );

        mockCreateUsecase.execute.mockResolvedValue(newEntity);
        mockUpdateUsecase.execute.mockResolvedValue(updatedEntity);
        mockDeleteUsecase.execute.mockResolvedValue(undefined);
        mockPagingUsecase.execute.mockResolvedValue({
          data: [newEntity],
          totalItems: 1,
          currentPage: 1,
          totalPages: 1,
        });

        // Act & Assert
        // Create
        const created = await service.create(newEntity);
        expect(created).toEqual(newEntity);

        // Read (Paging)
        const paged = await service.paging(mockPagingRequest);
        expect(paged.data).toContain(newEntity);

        // Update
        const updated = await service.update(updatedEntity);
        expect(updated).toEqual(updatedEntity);

        // Delete
        await service.delete('PLANT_CRUD');
        expect(deleteUsecase.execute).toHaveBeenCalledWith('PLANT_CRUD');
      });

      it('harus berhasil menangani concurrent operations', async () => {
        // Arrange
        const entities = Array.from(
          { length: 5 },
          (_, i) =>
            new PlantEntity(
              `PLANT${i}`,
              'COMPANY001',
              `Plant ${i}`,
              'admin',
              new Date(),
              'admin',
              new Date(),
            ),
        );

        mockCreateUsecase.execute.mockImplementation((entity) =>
          Promise.resolve(entity),
        );

        // Act
        const results = await Promise.all(
          entities.map((entity) => service.create(entity)),
        );

        // Assert
        expect(results).toHaveLength(5);
        results.forEach((result, index) => {
          expect(result).toEqual(entities[index]);
        });
        expect(createUsecase.execute).toHaveBeenCalledTimes(5);
      });
    });

    describe('❌ Negative Integration Cases', () => {
      it('harus menangani cascade failures dari multiple operations', async () => {
        // Arrange
        const cascadeError = new Error('System-wide failure');
        mockCreateUsecase.execute.mockRejectedValue(cascadeError);
        mockUpdateUsecase.execute.mockRejectedValue(cascadeError);
        mockDeleteUsecase.execute.mockRejectedValue(cascadeError);

        // Act & Assert
        await expect(service.create(mockPlantEntity)).rejects.toThrow(
          'System-wide failure',
        );
        await expect(service.update(mockPlantEntity)).rejects.toThrow(
          'System-wide failure',
        );
        await expect(service.delete('PLANT001')).rejects.toThrow(
          'System-wide failure',
        );
      });

      it('harus menangani partial failure dalam batch operations', async () => {
        // Arrange
        const entities = [
          new PlantEntity(
            'PLANT1',
            'COMPANY001',
            'Plant 1',
            'admin',
            new Date(),
            'admin',
            new Date(),
          ),
          new PlantEntity(
            'PLANT2',
            'COMPANY001',
            'Plant 2',
            'admin',
            new Date(),
            'admin',
            new Date(),
          ),
          new PlantEntity(
            'PLANT3',
            'COMPANY001',
            'Plant 3',
            'admin',
            new Date(),
            'admin',
            new Date(),
          ),
        ];

        mockCreateUsecase.execute
          .mockResolvedValueOnce(entities[0])
          .mockRejectedValueOnce(new Error('Failed to create PLANT2'))
          .mockResolvedValueOnce(entities[2]);

        // Act
        const results = await Promise.allSettled(
          entities.map((entity) => service.create(entity)),
        );

        // Assert
        expect(results[0].status).toBe('fulfilled');
        expect(results[1].status).toBe('rejected');
        expect(results[2].status).toBe('fulfilled');
      });
    });

    describe('🔄 Edge Integration Cases', () => {
      it('harus menangani rapid successive operations pada entity yang sama', async () => {
        // Arrange
        const entityId = 'PLANT_RAPID';
        const entity = new PlantEntity(
          entityId,
          'COMPANY001',
          'Rapid Test Plant',
          'admin',
          new Date(),
          'admin',
          new Date(),
        );

        mockCreateUsecase.execute.mockResolvedValue(entity);
        mockUpdateUsecase.execute.mockResolvedValue(entity);
        mockDeleteUsecase.execute.mockResolvedValue(undefined);

        // Act
        await service.create(entity);
        await service.update(entity);
        await service.delete(entityId);

        // Assert
        expect(createUsecase.execute).toHaveBeenCalledWith(entity);
        expect(updateUsecase.execute).toHaveBeenCalledWith(entity);
        expect(deleteUsecase.execute).toHaveBeenCalledWith(entityId);
      });

      it('harus menangani stress test dengan banyak operasi simultan', async () => {
        // Arrange
        const operationCount = 100;
        const operations = Array.from({ length: operationCount }, (_, i) => {
          const entity = new PlantEntity(
            `PLANT${i}`,
            'COMPANY001',
            `Plant ${i}`,
            'admin',
            new Date(),
            'admin',
            new Date(),
          );
          return service.create(entity);
        });

        mockCreateUsecase.execute.mockImplementation((entity) =>
          Promise.resolve(entity),
        );

        // Act
        const results = await Promise.all(operations);

        // Assert
        expect(results).toHaveLength(operationCount);
        expect(createUsecase.execute).toHaveBeenCalledTimes(operationCount);
      });
    });

    describe('🛡️ Security Integration Cases', () => {
      it('harus menangani koordinated security attack simulation', async () => {
        // Arrange
        const attackPayloads = [
          "'; DROP TABLE plants; --",
          '<script>alert("XSS")</script>',
          '$(rm -rf /)',
          '{"$ne": null}',
          'admin)(|(password=*))',
        ];

        mockCreateUsecase.execute.mockImplementation((entity) =>
          Promise.resolve(entity),
        );

        // Act
        const results = await Promise.all(
          attackPayloads.map((payload, i) => {
            const entity = new PlantEntity(
              `ATTACK${i}`,
              'COMPANY001',
              payload,
              payload,
              new Date(),
              payload,
              new Date(),
            );
            return service.create(entity);
          }),
        );

        // Assert
        expect(results).toHaveLength(attackPayloads.length);
        expect(createUsecase.execute).toHaveBeenCalledTimes(
          attackPayloads.length,
        );
      });

      it('harus menangani mixed legitimate dan malicious requests', async () => {
        // Arrange
        const legitimateEntity = new PlantEntity(
          'PLANT_LEGIT',
          'COMPANY001',
          'Legitimate Plant',
          'admin',
          new Date(),
          'admin',
          new Date(),
        );
        const maliciousEntity = new PlantEntity(
          'PLANT_HACK',
          'COMPANY001',
          '<script>alert("hack")</script>',
          'admin',
          new Date(),
          'admin',
          new Date(),
        );

        mockCreateUsecase.execute.mockImplementation((entity) =>
          Promise.resolve(entity),
        );

        // Act
        const results = await Promise.all([
          service.create(legitimateEntity),
          service.create(maliciousEntity),
        ]);

        // Assert
        expect(results).toHaveLength(2);
        expect(results[0]).toEqual(legitimateEntity);
        expect(results[1]).toEqual(maliciousEntity);
      });
    });
  });
});
