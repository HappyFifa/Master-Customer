import { Test, TestingModule } from '@nestjs/testing';
import { PlantCreateUsecase } from './PlantCreateUsecase';
import { IPlantRepository } from '../repository/IPlantRepository';
import { PlantEntity } from '../entity/PlantEntity';

describe('PlantCreateUsecase', () => {
  let usecase: PlantCreateUsecase;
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
        PlantCreateUsecase,
        {
          provide: 'IPlantRepository',
          useValue: mockRepository,
        },
      ],
    }).compile();

    usecase = module.get<PlantCreateUsecase>(PlantCreateUsecase);
    repository = module.get('IPlantRepository');
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(usecase).toBeDefined();
  });

  describe('execute', () => {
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
      it('harus berhasil memanggil repository.create dan mengembalikan plant entity yang dibuat', async () => {
        // Arrange
        repository.create.mockResolvedValue(newPlantEntity);

        // Act
        const result = await usecase.execute(newPlantEntity);

        // Assert
        expect(repository.create).toHaveBeenCalledWith(newPlantEntity);
        expect(repository.create).toHaveBeenCalledTimes(1);
        expect(result).toEqual(newPlantEntity);
      });

      it('harus meneruskan semua properti entity ke repository', async () => {
        // Arrange
        repository.create.mockResolvedValue(newPlantEntity);

        // Act
        await usecase.execute(newPlantEntity);

        // Assert
        expect(repository.create).toHaveBeenCalledWith(
          expect.objectContaining({
            plantId: newPlantEntity.plantId,
            plantNm: newPlantEntity.plantNm,
            createdBy: newPlantEntity.createdBy,
            createdDt: newPlantEntity.createdDt,
            changedBy: newPlantEntity.changedBy,
            changedDt: newPlantEntity.changedDt,
          }),
        );
      });

      it('harus berhasil membuat plant dengan data minimal yang valid', async () => {
        // Arrange
        const minimalEntity = new PlantEntity(
          'P001',
          'C001',
          'P',
          'u',
          new Date(),
          'u',
          new Date(),
        );
        repository.create.mockResolvedValue(minimalEntity);

        // Act
        const result = await usecase.execute(minimalEntity);

        // Assert
        expect(repository.create).toHaveBeenCalledWith(minimalEntity);
        expect(result).toEqual(minimalEntity);
      });

      it('harus berhasil membuat plant dengan data maksimal', async () => {
        // Arrange
        const maximalEntity = new PlantEntity(
          'PLANT_VERY_LONG_ID_TEST_123456789',
          'COMPANY001',
          'Very Long Plant Name That Could Be Used In Real World Scenario Testing',
          'very_long_admin_username_test',
          new Date('2023-01-01T00:00:00.000Z'),
          'very_long_changer_username_test',
          new Date('2023-12-31T23:59:59.999Z'),
        );
        repository.create.mockResolvedValue(maximalEntity);

        // Act
        const result = await usecase.execute(maximalEntity);

        // Assert
        expect(repository.create).toHaveBeenCalledWith(maximalEntity);
        expect(result).toEqual(maximalEntity);
      });
    });

    describe('❌ Negative Test Cases', () => {
      it('harus melempar error ketika repository.create gagal', async () => {
        // Arrange
        const errorMessage = 'Create operation failed';
        repository.create.mockRejectedValue(new Error(errorMessage));

        // Act & Assert
        await expect(usecase.execute(newPlantEntity)).rejects.toThrow(
          errorMessage,
        );
        expect(repository.create).toHaveBeenCalledWith(newPlantEntity);
      });

      it('harus melempar ConflictException ketika plant ID sudah ada', async () => {
        // Arrange
        const conflictError = new Error(
          'Duplicate key value violates unique constraint',
        );
        conflictError.name = 'ConflictException';
        repository.create.mockRejectedValue(conflictError);

        // Act & Assert
        await expect(usecase.execute(newPlantEntity)).rejects.toThrow(
          'Duplicate key value violates unique constraint',
        );
        expect(repository.create).toHaveBeenCalledWith(newPlantEntity);
      });

      it('harus melempar ValidationException ketika data tidak valid', async () => {
        // Arrange
        const validationError = new Error('Invalid plant data provided');
        validationError.name = 'ValidationException';
        repository.create.mockRejectedValue(validationError);

        // Act & Assert
        await expect(usecase.execute(newPlantEntity)).rejects.toThrow(
          'Invalid plant data provided',
        );
      });

      it('harus propagate database constraint errors', async () => {
        // Arrange
        const constraintError = new Error(
          'CHECK constraint failed: plant_nm_length',
        );
        repository.create.mockRejectedValue(constraintError);

        // Act & Assert
        await expect(usecase.execute(newPlantEntity)).rejects.toThrow(
          'CHECK constraint failed: plant_nm_length',
        );
      });
    });

    describe('🔄 Edge Test Cases', () => {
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
        repository.create.mockResolvedValue(futureEntity);

        // Act
        const result = await usecase.execute(futureEntity);

        // Assert
        expect(repository.create).toHaveBeenCalledWith(futureEntity);
        expect(result).toEqual(futureEntity);
      });

      it('harus menangani entity dengan tanggal di masa lalu yang jauh', async () => {
        // Arrange
        const oldDate = new Date('1900-01-01');
        const oldEntity = new PlantEntity(
          'PLANT004',
          'COMPANY001',
          'Historic Plant',
          'admin',
          oldDate,
          'admin',
          oldDate,
        );
        repository.create.mockResolvedValue(oldEntity);

        // Act
        const result = await usecase.execute(oldEntity);

        // Assert
        expect(repository.create).toHaveBeenCalledWith(oldEntity);
        expect(result).toEqual(oldEntity);
      });

      it('harus menangani entity dengan tanggal changedDt sama dengan createdDt', async () => {
        // Arrange
        const sameDate = new Date('2023-01-01');
        const sameDateEntity = new PlantEntity(
          'PLANT005',
          'COMPANY001',
          'Same Date Plant',
          'admin',
          sameDate,
          'admin',
          sameDate,
        );
        repository.create.mockResolvedValue(sameDateEntity);

        // Act
        const result = await usecase.execute(sameDateEntity);

        // Assert
        expect(repository.create).toHaveBeenCalledWith(sameDateEntity);
        expect(result).toEqual(sameDateEntity);
      });

      it('harus menangani entity dengan createdBy dan changedBy berbeda', async () => {
        // Arrange
        const differentUserEntity = new PlantEntity(
          'PLANT006',
          'COMPANY001',
          'Different User Plant',
          'creator_user',
          new Date(),
          'modifier_user',
          new Date(),
        );
        repository.create.mockResolvedValue(differentUserEntity);

        // Act
        const result = await usecase.execute(differentUserEntity);

        // Assert
        expect(repository.create).toHaveBeenCalledWith(differentUserEntity);
        expect(result).toEqual(differentUserEntity);
      });
    });

    describe('🛡️ Vulnerability Test Cases', () => {
      it('harus meneruskan input berbahaya ke repository untuk divalidasi', async () => {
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
        repository.create.mockResolvedValue(maliciousEntity);

        // Act
        const result = await usecase.execute(maliciousEntity);

        // Assert
        expect(repository.create).toHaveBeenCalledWith(maliciousEntity);
        expect(result).toEqual(maliciousEntity);
        // Repository layer bertanggung jawab untuk sanitasi input
      });

      it('harus menangani input dengan karakter Unicode yang tidak biasa', async () => {
        // Arrange
        const unicodeEntity = new PlantEntity(
          'PLANT007',
          'COMPANY001',
          '🏭工場 тест завод \\u0000\\uFEFF',
          'admin\\x00',
          new Date(),
          'admin',
          new Date(),
        );
        repository.create.mockResolvedValue(unicodeEntity);

        // Act
        const result = await usecase.execute(unicodeEntity);

        // Assert
        expect(repository.create).toHaveBeenCalledWith(unicodeEntity);
        expect(result).toEqual(unicodeEntity);
      });

      it('harus menangani input dengan path traversal attempt', async () => {
        // Arrange
        const pathTraversalEntity = new PlantEntity(
          '../../../etc/passwd',
          'COMPANY001',
          '..\\\\windows\\\\system32',
          'admin',
          new Date(),
          'admin',
          new Date(),
        );
        repository.create.mockResolvedValue(pathTraversalEntity);

        // Act
        const result = await usecase.execute(pathTraversalEntity);

        // Assert
        expect(repository.create).toHaveBeenCalledWith(pathTraversalEntity);
        expect(result).toEqual(pathTraversalEntity);
      });

      it('harus menangani input dengan NoSQL injection attempt', async () => {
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
        repository.create.mockResolvedValue(nosqlEntity);

        // Act
        const result = await usecase.execute(nosqlEntity);

        // Assert
        expect(repository.create).toHaveBeenCalledWith(nosqlEntity);
        expect(result).toEqual(nosqlEntity);
      });

      it('harus menangani input dengan LDAP injection attempt', async () => {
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
        repository.create.mockResolvedValue(ldapEntity);

        // Act
        const result = await usecase.execute(ldapEntity);

        // Assert
        expect(repository.create).toHaveBeenCalledWith(ldapEntity);
        expect(result).toEqual(ldapEntity);
      });
    });

    describe('integration scenarios', () => {
      describe('📊 Positive Integration Test Cases', () => {
        it('harus dapat melakukan create operation lengkap', async () => {
          // Arrange
          const integrationEntity = new PlantEntity(
            'INTEGRATION_PLANT',
            'COMPANY001',
            'Integration Test Plant',
            'integration_user',
            new Date('2023-06-01'),
            'integration_user',
            new Date('2023-06-01'),
          );
          repository.create.mockResolvedValue(integrationEntity);

          // Act
          const result = await usecase.execute(integrationEntity);

          // Assert
          expect(repository.create).toHaveBeenCalledWith(integrationEntity);
          expect(result).toEqual(integrationEntity);
          expect(result.plantId).toBe('INTEGRATION_PLANT');
          expect(result.plantNm).toBe('Integration Test Plant');
          expect(result.createdBy).toBe('integration_user');
          expect(result.changedBy).toBe('integration_user');
        });

        it('harus dapat handle multiple create operations', async () => {
          // Arrange
          const entity1 = new PlantEntity(
            'PLANT1',
            'COMPANY001',
            'Plant 1',
            'admin',
            new Date(),
            'admin',
            new Date(),
          );
          const entity2 = new PlantEntity(
            'PLANT2',
            'COMPANY001',
            'Plant 2',
            'admin',
            new Date(),
            'admin',
            new Date(),
          );

          repository.create.mockImplementation((entity) =>
            Promise.resolve(entity),
          );

          // Act
          const result1 = await usecase.execute(entity1);
          const result2 = await usecase.execute(entity2);

          // Assert
          expect(result1).toEqual(entity1);
          expect(result2).toEqual(entity2);
          expect(repository.create).toHaveBeenCalledTimes(2);
          expect(repository.create).toHaveBeenNthCalledWith(1, entity1);
          expect(repository.create).toHaveBeenNthCalledWith(2, entity2);
        });
      });

      describe('❌ Negative Integration Test Cases', () => {
        it('harus menangani error chain dari multiple dependencies', async () => {
          // Arrange
          const chainError = new Error('Database transaction failed');
          chainError.name = 'TransactionError';
          repository.create.mockRejectedValue(chainError);

          // Act & Assert
          await expect(usecase.execute(newPlantEntity)).rejects.toThrow(
            'Database transaction failed',
          );
          expect(repository.create).toHaveBeenCalledWith(newPlantEntity);
        });

        it('harus menangani timeout scenarios', async () => {
          // Arrange
          const timeoutError = new Error('Operation timeout after 30 seconds');
          timeoutError.name = 'TimeoutError';
          repository.create.mockRejectedValue(timeoutError);

          // Act & Assert
          await expect(usecase.execute(newPlantEntity)).rejects.toThrow(
            'Operation timeout after 30 seconds',
          );
        });
      });
    });
  });
});
