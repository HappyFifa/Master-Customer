import { Test, TestingModule } from '@nestjs/testing';
import { PlantPagingUsecase } from './PlantPagingUsecase';
import { IPlantRepository } from '../repository/IPlantRepository';
import { PlantEntity } from '../entity/PlantEntity';
import {
  PagingRequestDto,
  PagingDataResponse,
} from '@/core/domain/DataTransferObject';

describe('PlantPagingUsecase', () => {
  let usecase: PlantPagingUsecase;
  let repository: jest.Mocked<IPlantRepository>;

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

  // Mock repository object
  const mockRepository = {
    findAll: jest.fn(),
    findById: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PlantPagingUsecase,
        {
          provide: 'IPlantRepository',
          useValue: mockRepository,
        },
      ],
    }).compile();

    usecase = module.get<PlantPagingUsecase>(PlantPagingUsecase);
    repository = module.get('IPlantRepository');
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(usecase).toBeDefined();
  });

  describe('execute', () => {
    const mockPagingRequest: PagingRequestDto = {
      page: 1,
      limit: 10,
      quickSearch: '',
      search: [],
      sort: [],
    };

    describe('📊 Positive Test Cases', () => {
      it('harus berhasil memanggil repository.findAll dengan parameter yang benar', async () => {
        // Arrange
        repository.findAll.mockResolvedValue(mockPagingResponse);

        // Act
        const result = await usecase.execute(mockPagingRequest);

        // Assert
        expect(repository.findAll).toHaveBeenCalledWith(mockPagingRequest);
        expect(repository.findAll).toHaveBeenCalledTimes(1);
        expect(result).toEqual(mockPagingResponse);
      });

      it('harus berhasil dengan quickSearch', async () => {
        // Arrange
        const searchRequest: PagingRequestDto = {
          ...mockPagingRequest,
          quickSearch: 'Plant Test',
        };
        repository.findAll.mockResolvedValue(mockPagingResponse);

        // Act
        const result = await usecase.execute(searchRequest);

        // Assert
        expect(repository.findAll).toHaveBeenCalledWith(searchRequest);
        expect(result).toEqual(mockPagingResponse);
      });

      it('harus berhasil dengan advanced search filters', async () => {
        // Arrange
        const advancedSearchRequest: PagingRequestDto = {
          page: 1,
          limit: 20,
          quickSearch: '',
          search: [
            {
              field: 'plantNm',
              type: 'string',
              operator: 'contains',
              value: 'Factory',
            },
            {
              field: 'createdBy',
              type: 'string',
              operator: 'equals',
              value: 'admin',
            },
          ],
          sort: [{ field: 'plantNm', direction: 'asc' }],
        };
        repository.findAll.mockResolvedValue(mockPagingResponse);

        // Act
        const result = await usecase.execute(advancedSearchRequest);

        // Assert
        expect(repository.findAll).toHaveBeenCalledWith(advancedSearchRequest);
        expect(result).toEqual(mockPagingResponse);
      });

      it('harus berhasil dengan custom pagination parameters', async () => {
        // Arrange
        const customPagingRequest: PagingRequestDto = {
          page: 3,
          limit: 50,
          quickSearch: 'factory',
          search: [],
          sort: [{ field: 'createdDt', direction: 'desc' }],
        };
        const customResponse: PagingDataResponse<PlantEntity> = {
          data: [],
          totalItems: 0,
          currentPage: 3,
          totalPages: 0,
        };
        repository.findAll.mockResolvedValue(customResponse);

        // Act
        const result = await usecase.execute(customPagingRequest);

        // Assert
        expect(repository.findAll).toHaveBeenCalledWith(customPagingRequest);
        expect(result).toEqual(customResponse);
      });

      it('harus mengembalikan data kosong ketika tidak ada hasil', async () => {
        // Arrange
        const emptyResponse: PagingDataResponse<PlantEntity> = {
          data: [],
          totalItems: 0,
          currentPage: 1,
          totalPages: 0,
        };
        repository.findAll.mockResolvedValue(emptyResponse);

        // Act
        const result = await usecase.execute(mockPagingRequest);

        // Assert
        expect(result).toEqual(emptyResponse);
        expect(result.data).toHaveLength(0);
      });

      it('harus berhasil dengan multiple plants dalam response', async () => {
        // Arrange
        const multiplePlantsResponse: PagingDataResponse<PlantEntity> = {
          data: [
            mockPlantEntity,
            new PlantEntity(
              'PLANT002',
              'COMPANY001',
              'Plant 2',
              'user',
              new Date(),
              'user',
              new Date(),
            ),
            new PlantEntity(
              'PLANT003',
              'COMPANY001',
              'Plant 3',
              'admin',
              new Date(),
              'admin',
              new Date(),
            ),
          ],
          totalItems: 3,
          currentPage: 1,
          totalPages: 1,
        };
        repository.findAll.mockResolvedValue(multiplePlantsResponse);

        // Act
        const result = await usecase.execute(mockPagingRequest);

        // Assert
        expect(result).toEqual(multiplePlantsResponse);
        expect(result.data).toHaveLength(3);
      });
    });

    describe('❌ Negative Test Cases', () => {
      it('harus melempar error ketika repository.findAll gagal', async () => {
        // Arrange
        const errorMessage = 'Database connection failed';
        repository.findAll.mockRejectedValue(new Error(errorMessage));

        // Act & Assert
        await expect(usecase.execute(mockPagingRequest)).rejects.toThrow(
          errorMessage,
        );
        expect(repository.findAll).toHaveBeenCalledWith(mockPagingRequest);
      });

      it('harus melempar error ketika repository melempar custom error', async () => {
        // Arrange
        const customError = new Error('Query timeout exceeded');
        customError.name = 'QueryTimeoutError';
        repository.findAll.mockRejectedValue(customError);

        // Act & Assert
        await expect(usecase.execute(mockPagingRequest)).rejects.toThrow(
          'Query timeout exceeded',
        );
      });

      it('harus propagate validation errors dari repository', async () => {
        // Arrange
        const validationError = new Error('Invalid search criteria provided');
        validationError.name = 'ValidationError';
        repository.findAll.mockRejectedValue(validationError);

        // Act & Assert
        await expect(usecase.execute(mockPagingRequest)).rejects.toThrow(
          'Invalid search criteria provided',
        );
      });

      it('harus propagate permission errors', async () => {
        // Arrange
        const permissionError = new Error(
          'Insufficient permissions to access plants',
        );
        permissionError.name = 'PermissionError';
        repository.findAll.mockRejectedValue(permissionError);

        // Act & Assert
        await expect(usecase.execute(mockPagingRequest)).rejects.toThrow(
          'Insufficient permissions to access plants',
        );
      });

      it('harus propagate rate limit errors', async () => {
        // Arrange
        const rateLimitError = new Error(
          'Too many requests, please try again later',
        );
        rateLimitError.name = 'RateLimitError';
        repository.findAll.mockRejectedValue(rateLimitError);

        // Act & Assert
        await expect(usecase.execute(mockPagingRequest)).rejects.toThrow(
          'Too many requests, please try again later',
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
        repository.findAll.mockResolvedValue(mockPagingResponse);

        // Act
        const result = await usecase.execute(requestWithUndefined);

        // Assert
        expect(repository.findAll).toHaveBeenCalledWith(requestWithUndefined);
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
        repository.findAll.mockResolvedValue(mockPagingResponse);

        // Act
        const result = await usecase.execute(requestWithEmptyArrays);

        // Assert
        expect(repository.findAll).toHaveBeenCalledWith(requestWithEmptyArrays);
        expect(result).toEqual(mockPagingResponse);
      });

      it('harus menangani pagination dengan nilai ekstrem', async () => {
        // Arrange
        const extremePagingRequest: PagingRequestDto = {
          page: 999999,
          limit: 1,
          quickSearch: '',
          search: [],
          sort: [],
        };
        const extremeResponse: PagingDataResponse<PlantEntity> = {
          data: [],
          totalItems: 0,
          currentPage: 999999,
          totalPages: 0,
        };
        repository.findAll.mockResolvedValue(extremeResponse);

        // Act
        const result = await usecase.execute(extremePagingRequest);

        // Assert
        expect(repository.findAll).toHaveBeenCalledWith(extremePagingRequest);
        expect(result).toEqual(extremeResponse);
      });

      it('harus menangani limit yang sangat besar', async () => {
        // Arrange
        const largeLimitRequest: PagingRequestDto = {
          page: 1,
          limit: 10000,
          quickSearch: '',
          search: [],
          sort: [],
        };
        repository.findAll.mockResolvedValue(mockPagingResponse);

        // Act
        const result = await usecase.execute(largeLimitRequest);

        // Assert
        expect(repository.findAll).toHaveBeenCalledWith(largeLimitRequest);
        expect(result).toEqual(mockPagingResponse);
      });

      it('harus menangani quickSearch yang sangat panjang', async () => {
        // Arrange
        const longSearchRequest: PagingRequestDto = {
          page: 1,
          limit: 10,
          quickSearch: 'A'.repeat(10000),
          search: [],
          sort: [],
        };
        repository.findAll.mockResolvedValue(mockPagingResponse);

        // Act
        const result = await usecase.execute(longSearchRequest);

        // Assert
        expect(repository.findAll).toHaveBeenCalledWith(longSearchRequest);
        expect(result).toEqual(mockPagingResponse);
      });
    });

    describe('🛡️ Vulnerability Test Cases', () => {
      it('harus meneruskan input berbahaya ke repository untuk divalidasi', async () => {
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
        repository.findAll.mockResolvedValue(mockPagingResponse);

        // Act
        const result = await usecase.execute(maliciousRequest);

        // Assert
        expect(repository.findAll).toHaveBeenCalledWith(maliciousRequest);
        expect(result).toEqual(mockPagingResponse);
        // Repository layer bertanggung jawab untuk validasi SQL injection
      });

      it('harus menangani input dengan XSS attempt', async () => {
        // Arrange
        const xssRequest: PagingRequestDto = {
          page: 1,
          limit: 10,
          quickSearch: '<script>alert("xss")</script>',
          search: [
            {
              field: 'plantNm',
              type: 'string',
              operator: 'contains',
              value: '<img src=x onerror=alert("xss")>',
            },
          ],
          sort: [{ field: '<script>alert("sort")</script>', direction: 'asc' }],
        };
        repository.findAll.mockResolvedValue(mockPagingResponse);

        // Act
        const result = await usecase.execute(xssRequest);

        // Assert
        expect(repository.findAll).toHaveBeenCalledWith(xssRequest);
        expect(result).toEqual(mockPagingResponse);
      });

      it('harus menangani NoSQL injection attempts', async () => {
        // Arrange
        const nosqlRequest: PagingRequestDto = {
          page: 1,
          limit: 10,
          quickSearch: '{"$ne": null}',
          search: [
            {
              field: 'plantNm',
              type: 'string',
              operator: 'contains',
              value: '{"$gt": ""}',
            },
          ],
          sort: [],
        };
        repository.findAll.mockResolvedValue(mockPagingResponse);

        // Act
        const result = await usecase.execute(nosqlRequest);

        // Assert
        expect(repository.findAll).toHaveBeenCalledWith(nosqlRequest);
        expect(result).toEqual(mockPagingResponse);
      });

      it('harus menangani LDAP injection attempts', async () => {
        // Arrange
        const ldapRequest: PagingRequestDto = {
          page: 1,
          limit: 10,
          quickSearch: 'admin)(|(password=*))',
          search: [
            {
              field: 'createdBy',
              type: 'string',
              operator: 'equals',
              value: '*()(uid=*)',
            },
          ],
          sort: [],
        };
        repository.findAll.mockResolvedValue(mockPagingResponse);

        // Act
        const result = await usecase.execute(ldapRequest);

        // Assert
        expect(repository.findAll).toHaveBeenCalledWith(ldapRequest);
        expect(result).toEqual(mockPagingResponse);
      });

      it('harus menangani input dengan Unicode exploitation', async () => {
        // Arrange
        const unicodeRequest: PagingRequestDto = {
          page: 1,
          limit: 10,
          quickSearch: '\\u0000\\uFEFF\\u200B',
          search: [
            {
              field: 'plantNm',
              type: 'string',
              operator: 'contains',
              value: '\\u202E\\u0000',
            },
          ],
          sort: [],
        };
        repository.findAll.mockResolvedValue(mockPagingResponse);

        // Act
        const result = await usecase.execute(unicodeRequest);

        // Assert
        expect(repository.findAll).toHaveBeenCalledWith(unicodeRequest);
        expect(result).toEqual(mockPagingResponse);
      });

      it('harus menangani input dengan format string attacks', async () => {
        // Arrange
        const formatStringRequest: PagingRequestDto = {
          page: 1,
          limit: 10,
          quickSearch: '%s%s%s%s%s%s%s%s%s%s%s%s',
          search: [
            {
              field: 'plantNm',
              type: 'string',
              operator: 'contains',
              value: '%x%x%x%x',
            },
          ],
          sort: [],
        };
        repository.findAll.mockResolvedValue(mockPagingResponse);

        // Act
        const result = await usecase.execute(formatStringRequest);

        // Assert
        expect(repository.findAll).toHaveBeenCalledWith(formatStringRequest);
        expect(result).toEqual(mockPagingResponse);
      });
    });

    describe('integration scenarios', () => {
      describe('📊 Positive Integration Test Cases', () => {
        it('harus dapat menangani full search and pagination flow', async () => {
          // Arrange
          const complexRequest: PagingRequestDto = {
            page: 2,
            limit: 25,
            quickSearch: 'production',
            search: [
              {
                field: 'plantNm',
                type: 'string',
                operator: 'contains',
                value: 'Factory',
              },
              {
                field: 'createdDt',
                type: 'date',
                operator: 'between',
                value: ['2023-01-01', '2023-12-31'],
              },
            ],
            sort: [
              { field: 'plantNm', direction: 'asc' },
              { field: 'createdDt', direction: 'desc' },
            ],
          };
          const complexResponse: PagingDataResponse<PlantEntity> = {
            data: [mockPlantEntity],
            totalItems: 50,
            currentPage: 2,
            totalPages: 2,
          };
          repository.findAll.mockResolvedValue(complexResponse);

          // Act
          const result = await usecase.execute(complexRequest);

          // Assert
          expect(repository.findAll).toHaveBeenCalledWith(complexRequest);
          expect(result).toEqual(complexResponse);
          expect(result.currentPage).toBe(2);
          expect(result.totalItems).toBe(50);
        });

        it('harus dapat handle multiple concurrent requests', async () => {
          // Arrange
          const requests = [
            { page: 1, limit: 10, quickSearch: 'test1', search: [], sort: [] },
            { page: 2, limit: 20, quickSearch: 'test2', search: [], sort: [] },
            { page: 3, limit: 30, quickSearch: 'test3', search: [], sort: [] },
          ];

          repository.findAll.mockImplementation((req) =>
            Promise.resolve({
              data: [mockPlantEntity],
              totalItems: 1,
              currentPage: req.page || 1,
              totalPages: 1,
            }),
          );

          // Act
          const results = await Promise.all(
            requests.map((req) => usecase.execute(req)),
          );

          // Assert
          expect(results).toHaveLength(3);
          results.forEach((result, index) => {
            expect(result.currentPage).toBe(requests[index].page);
          });
          expect(repository.findAll).toHaveBeenCalledTimes(3);
        });
      });

      describe('❌ Negative Integration Test Cases', () => {
        it('harus menangani cascade failures dari multiple dependencies', async () => {
          // Arrange
          const cascadeError = new Error(
            'Cascading failure: cache server down, database overloaded',
          );
          cascadeError.name = 'CascadeFailureError';
          repository.findAll.mockRejectedValue(cascadeError);

          // Act & Assert
          await expect(usecase.execute(mockPagingRequest)).rejects.toThrow(
            'Cascading failure: cache server down, database overloaded',
          );
        });

        it('harus menangani partial data corruption scenarios', async () => {
          // Arrange
          const corruptionError = new Error(
            'Data corruption detected in plants table',
          );
          corruptionError.name = 'DataCorruptionError';
          repository.findAll.mockRejectedValue(corruptionError);

          // Act & Assert
          await expect(usecase.execute(mockPagingRequest)).rejects.toThrow(
            'Data corruption detected in plants table',
          );
        });

        it('harus menangani memory exhaustion scenarios', async () => {
          // Arrange
          const memoryError = new Error('Out of memory: result set too large');
          memoryError.name = 'OutOfMemoryError';
          repository.findAll.mockRejectedValue(memoryError);

          // Act & Assert
          await expect(usecase.execute(mockPagingRequest)).rejects.toThrow(
            'Out of memory: result set too large',
          );
        });
      });
    });
  });
});
