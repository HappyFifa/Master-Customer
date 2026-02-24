import { Test, TestingModule } from '@nestjs/testing';
import { GetPlantByIdUseCase } from './GetPlantByIdUseCase';
import { IPlantRepository } from '../repository/IPlantRepository';
import { PlantEntity } from '../entity/PlantEntity';

describe('GetPlantByIdUseCase', () => {
  let usecase: GetPlantByIdUseCase;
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
        GetPlantByIdUseCase,
        {
          provide: 'IPlantRepository',
          useValue: mockRepository,
        },
      ],
    }).compile();

    usecase = module.get<GetPlantByIdUseCase>(GetPlantByIdUseCase);
    repository = module.get('IPlantRepository');
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(usecase).toBeDefined();
  });

  describe('execute', () => {
    const validPlantId = 'PLANT001';

    describe('📊 Positive Test Cases', () => {
      it('harus berhasil memanggil repository.findById dan mengembalikan plant entity', async () => {
        // Arrange
        repository.findById.mockResolvedValue(mockPlantEntity);

        // Act
        const result = await usecase.execute(validPlantId);

        // Assert
        expect(repository.findById).toHaveBeenCalledWith(validPlantId);
        expect(repository.findById).toHaveBeenCalledTimes(1);
        expect(result).toEqual(mockPlantEntity);
      });

      it('harus mengembalikan null ketika plant tidak ditemukan', async () => {
        // Arrange
        repository.findById.mockResolvedValue(null);

        // Act
        const result = await usecase.execute('NONEXISTENT');

        // Assert
        expect(repository.findById).toHaveBeenCalledWith('NONEXISTENT');
        expect(result).toBeNull();
      });

      it('harus meneruskan parameter ID yang tepat ke repository', async () => {
        // Arrange
        const testId = 'PLANT123';
        repository.findById.mockResolvedValue(mockPlantEntity);

        // Act
        await usecase.execute(testId);

        // Assert
        expect(repository.findById).toHaveBeenCalledWith(testId);
        expect(repository.findById).toHaveBeenCalledTimes(1);
      });
    });

    describe('❌ Negative Test Cases', () => {
      it('harus melempar error ketika repository.findById gagal', async () => {
        // Arrange
        const errorMessage = 'Database connection failed';
        repository.findById.mockRejectedValue(new Error(errorMessage));

        // Act & Assert
        await expect(usecase.execute(validPlantId)).rejects.toThrow(
          errorMessage,
        );
        expect(repository.findById).toHaveBeenCalledWith(validPlantId);
      });

      it('harus melempar error ketika repository mengembalikan error custom', async () => {
        // Arrange
        const customError = new Error('Plant service unavailable');
        customError.name = 'ServiceUnavailableError';
        repository.findById.mockRejectedValue(customError);

        // Act & Assert
        await expect(usecase.execute(validPlantId)).rejects.toThrow(
          'Plant service unavailable',
        );
        expect(repository.findById).toHaveBeenCalledWith(validPlantId);
      });

      it('harus propagate NotFoundException dari repository', async () => {
        // Arrange
        const notFoundError = new Error('Plant not found in database');
        notFoundError.name = 'NotFoundException';
        repository.findById.mockRejectedValue(notFoundError);

        // Act & Assert
        await expect(usecase.execute(validPlantId)).rejects.toThrow(
          'Plant not found in database',
        );
      });
    });

    describe('🔄 Edge Test Cases', () => {
      it('harus menangani ID kosong', async () => {
        // Arrange
        repository.findById.mockResolvedValue(null);

        // Act
        const result = await usecase.execute('');

        // Assert
        expect(repository.findById).toHaveBeenCalledWith('');
        expect(result).toBeNull();
      });

      it('harus menangani ID dengan whitespace', async () => {
        // Arrange
        const idWithWhitespace = '  PLANT001  ';
        repository.findById.mockResolvedValue(mockPlantEntity);

        // Act
        const result = await usecase.execute(idWithWhitespace);

        // Assert
        expect(repository.findById).toHaveBeenCalledWith(idWithWhitespace);
        expect(result).toEqual(mockPlantEntity);
      });

      it('harus menangani ID dengan karakter khusus', async () => {
        // Arrange
        const specialId = 'PLANT-001_TEST';
        repository.findById.mockResolvedValue(null);

        // Act
        const result = await usecase.execute(specialId);

        // Assert
        expect(repository.findById).toHaveBeenCalledWith(specialId);
        expect(result).toBeNull();
      });

      it('harus menangani ID yang sangat panjang', async () => {
        // Arrange
        const longId = 'A'.repeat(1000);
        repository.findById.mockResolvedValue(null);

        // Act
        const result = await usecase.execute(longId);

        // Assert
        expect(repository.findById).toHaveBeenCalledWith(longId);
        expect(result).toBeNull();
      });
    });

    describe('🛡️ Vulnerability Test Cases', () => {
      it('harus meneruskan input berbahaya ke repository untuk divalidasi', async () => {
        // Arrange
        const maliciousId = "'; DROP TABLE tms_plant; --";
        repository.findById.mockResolvedValue(null);

        // Act
        const result = await usecase.execute(maliciousId);

        // Assert
        expect(repository.findById).toHaveBeenCalledWith(maliciousId);
        expect(result).toBeNull();
        // Repository layer bertanggung jawab untuk validasi SQL injection
      });

      it('harus menangani input dengan script injection', async () => {
        // Arrange
        const xssId = '<script>alert("xss")</script>';
        repository.findById.mockResolvedValue(null);

        // Act
        const result = await usecase.execute(xssId);

        // Assert
        expect(repository.findById).toHaveBeenCalledWith(xssId);
        expect(result).toBeNull();
      });

      it('harus menangani input dengan karakter Unicode berbahaya', async () => {
        // Arrange
        const unicodeId = '\\u0000\\uFEFF\\u200B';
        repository.findById.mockResolvedValue(null);

        // Act
        const result = await usecase.execute(unicodeId);

        // Assert
        expect(repository.findById).toHaveBeenCalledWith(unicodeId);
        expect(result).toBeNull();
      });

      it('harus menangani input dengan NULL bytes', async () => {
        // Arrange
        const nullByteId = 'PLANT001\\x00';
        repository.findById.mockResolvedValue(null);

        // Act
        const result = await usecase.execute(nullByteId);

        // Assert
        expect(repository.findById).toHaveBeenCalledWith(nullByteId);
        expect(result).toBeNull();
      });
    });

    describe('integration scenarios', () => {
      describe('📊 Positive Integration Test Cases', () => {
        it('harus dapat menangani flow lengkap dari request hingga response', async () => {
          // Arrange
          const testId = 'INTEGRATION_PLANT';
          const testEntity = new PlantEntity(
            testId,
            'COMPANY001',
            'Integration Test Plant',
            'system',
            new Date(),
            'system',
            new Date(),
          );
          repository.findById.mockResolvedValue(testEntity);

          // Act
          const result = await usecase.execute(testId);

          // Assert
          expect(repository.findById).toHaveBeenCalledWith(testId);
          expect(result).toEqual(testEntity);
          expect(result?.plantId).toBe(testId);
          expect(result?.plantNm).toBe('Integration Test Plant');
        });

        it('harus dapat menangani multiple calls dengan ID berbeda', async () => {
          // Arrange
          const id1 = 'PLANT001';
          const id2 = 'PLANT002';
          const entity1 = new PlantEntity(
            id1,
            'COMPANY001',
            'Plant 1',
            'admin',
            new Date(),
            'admin',
            new Date(),
          );
          const entity2 = new PlantEntity(
            id2,
            'COMPANY001',
            'Plant 2',
            'admin',
            new Date(),
            'admin',
            new Date(),
          );

          repository.findById.mockImplementation((id) => {
            if (id === id1) return Promise.resolve(entity1);
            if (id === id2) return Promise.resolve(entity2);
            return Promise.resolve(null);
          });

          // Act
          const result1 = await usecase.execute(id1);
          const result2 = await usecase.execute(id2);
          const result3 = await usecase.execute('NONEXISTENT');

          // Assert
          expect(result1).toEqual(entity1);
          expect(result2).toEqual(entity2);
          expect(result3).toBeNull();
          expect(repository.findById).toHaveBeenCalledTimes(3);
        });
      });

      describe('❌ Negative Integration Test Cases', () => {
        it('harus menangani error intermittent dari repository', async () => {
          // Arrange
          let callCount = 0;
          repository.findById.mockImplementation(() => {
            callCount++;
            if (callCount === 1) {
              return Promise.reject(new Error('Temporary database error'));
            }
            return Promise.resolve(mockPlantEntity);
          });

          // Act & Assert
          await expect(usecase.execute(validPlantId)).rejects.toThrow(
            'Temporary database error',
          );

          // Second call should work
          const result = await usecase.execute(validPlantId);
          expect(result).toEqual(mockPlantEntity);
          expect(repository.findById).toHaveBeenCalledTimes(2);
        });
      });
    });
  });
});
