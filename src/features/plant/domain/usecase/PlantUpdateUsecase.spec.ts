import { Test, TestingModule } from '@nestjs/testing';
import { PlantUpdateUsecase } from './PlantUpdateUsecase';
import { IPlantRepository } from '../repository/IPlantRepository';
import { PlantEntity } from '../entity/PlantEntity';

describe('PlantUpdateUsecase', () => {
  let usecase: PlantUpdateUsecase;
  let repository: jest.Mocked<IPlantRepository>;

  // Mock data untuk testing
  const originalPlantEntity = new PlantEntity(
    'PLANT001',
    'COMPANY001',
    'Original Plant Factory',
    'admin',
    new Date('2023-01-01'),
    'admin',
    new Date('2023-01-01'),
  );

  const updatedPlantEntity = new PlantEntity(
    'PLANT001',
    'COMPANY001',
    'Updated Plant Factory',
    'admin',
    new Date('2023-01-01'),
    'updater',
    new Date('2023-03-01'),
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
        PlantUpdateUsecase,
        {
          provide: 'IPlantRepository',
          useValue: mockRepository,
        },
      ],
    }).compile();

    usecase = module.get<PlantUpdateUsecase>(PlantUpdateUsecase);
    repository = module.get('IPlantRepository');
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(usecase).toBeDefined();
  });

  describe('execute', () => {
    describe('📊 Positive Test Cases', () => {
      it('harus berhasil memanggil repository.update dan mengembalikan plant entity yang diupdate', async () => {
        // Arrange
        repository.update.mockResolvedValue(updatedPlantEntity);

        // Act
        const result = await usecase.execute(updatedPlantEntity);

        // Assert
        expect(repository.update).toHaveBeenCalledWith(updatedPlantEntity);
        expect(repository.update).toHaveBeenCalledTimes(1);
        expect(result).toEqual(updatedPlantEntity);
      });

      it('harus meneruskan semua properti entity yang diupdate ke repository', async () => {
        // Arrange
        repository.update.mockResolvedValue(updatedPlantEntity);

        // Act
        await usecase.execute(updatedPlantEntity);

        // Assert
        expect(repository.update).toHaveBeenCalledWith(
          expect.objectContaining({
            plantId: updatedPlantEntity.plantId,
            plantNm: updatedPlantEntity.plantNm,
            createdBy: updatedPlantEntity.createdBy,
            createdDt: updatedPlantEntity.createdDt,
            changedBy: updatedPlantEntity.changedBy,
            changedDt: updatedPlantEntity.changedDt,
          }),
        );
      });

      it('harus berhasil update dengan hanya mengubah plantNm', async () => {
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
        repository.update.mockResolvedValue(partialUpdateEntity);

        // Act
        const result = await usecase.execute(partialUpdateEntity);

        // Assert
        expect(repository.update).toHaveBeenCalledWith(partialUpdateEntity);
        expect(result).toEqual(partialUpdateEntity);
        expect(result.plantNm).toBe('Only Name Changed');
      });

      it('harus berhasil update dengan mengubah semua field yang dapat diupdate', async () => {
        // Arrange
        const fullUpdateEntity = new PlantEntity(
          'PLANT001',
          'COMPANY001',
          'Completely New Plant Name',
          'original_creator',
          new Date('2023-01-01'),
          'new_modifier',
          new Date('2023-06-01'),
        );
        repository.update.mockResolvedValue(fullUpdateEntity);

        // Act
        const result = await usecase.execute(fullUpdateEntity);

        // Assert
        expect(repository.update).toHaveBeenCalledWith(fullUpdateEntity);
        expect(result).toEqual(fullUpdateEntity);
        expect(result.plantNm).toBe('Completely New Plant Name');
        expect(result.changedBy).toBe('new_modifier');
      });

      it('harus berhasil update dengan tanggal changedDt yang sama dengan createdDt', async () => {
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
        repository.update.mockResolvedValue(sameDateEntity);

        // Act
        const result = await usecase.execute(sameDateEntity);

        // Assert
        expect(repository.update).toHaveBeenCalledWith(sameDateEntity);
        expect(result).toEqual(sameDateEntity);
      });

      it('harus berhasil update dengan nama plant yang sangat panjang', async () => {
        // Arrange
        const longNameEntity = new PlantEntity(
          'PLANT001',
          'COMPANY001',
          'A'.repeat(1000),
          'admin',
          new Date('2023-01-01'),
          'admin',
          new Date('2023-03-01'),
        );
        repository.update.mockResolvedValue(longNameEntity);

        // Act
        const result = await usecase.execute(longNameEntity);

        // Assert
        expect(repository.update).toHaveBeenCalledWith(longNameEntity);
        expect(result).toEqual(longNameEntity);
      });
    });

    describe('❌ Negative Test Cases', () => {
      it('harus melempar error ketika repository.update gagal', async () => {
        // Arrange
        const errorMessage = 'Update operation failed';
        repository.update.mockRejectedValue(new Error(errorMessage));

        // Act & Assert
        await expect(usecase.execute(updatedPlantEntity)).rejects.toThrow(
          errorMessage,
        );
        expect(repository.update).toHaveBeenCalledWith(updatedPlantEntity);
      });

      it('harus melempar NotFoundException ketika plant tidak ditemukan untuk diupdate', async () => {
        // Arrange
        const notFoundError = new Error('Plant with id NONEXISTENT not found');
        notFoundError.name = 'NotFoundException';
        repository.update.mockRejectedValue(notFoundError);

        // Act & Assert
        await expect(usecase.execute(updatedPlantEntity)).rejects.toThrow(
          'Plant with id NONEXISTENT not found',
        );
        expect(repository.update).toHaveBeenCalledWith(updatedPlantEntity);
      });

      it('harus propagate ValidationException dari repository', async () => {
        // Arrange
        const validationError = new Error('Invalid plant name format');
        validationError.name = 'ValidationException';
        repository.update.mockRejectedValue(validationError);

        // Act & Assert
        await expect(usecase.execute(updatedPlantEntity)).rejects.toThrow(
          'Invalid plant name format',
        );
      });

      it('harus propagate ConflictException untuk concurrent update', async () => {
        // Arrange
        const conflictError = new Error('Plant was modified by another user');
        conflictError.name = 'ConflictException';
        repository.update.mockRejectedValue(conflictError);

        // Act & Assert
        await expect(usecase.execute(updatedPlantEntity)).rejects.toThrow(
          'Plant was modified by another user',
        );
      });

      it('harus propagate database constraint violations', async () => {
        // Arrange
        const constraintError = new Error(
          'CHECK constraint failed: plant_name_not_empty',
        );
        repository.update.mockRejectedValue(constraintError);

        // Act & Assert
        await expect(usecase.execute(updatedPlantEntity)).rejects.toThrow(
          'CHECK constraint failed: plant_name_not_empty',
        );
      });

      it('harus propagate unique constraint violations', async () => {
        // Arrange
        const uniqueError = new Error(
          'UNIQUE constraint failed: tms_plant.plant_nm',
        );
        repository.update.mockRejectedValue(uniqueError);

        // Act & Assert
        await expect(usecase.execute(updatedPlantEntity)).rejects.toThrow(
          'UNIQUE constraint failed: tms_plant.plant_nm',
        );
      });
    });

    describe('🔄 Edge Test Cases', () => {
      it('harus menangani update dengan changedDt di masa depan', async () => {
        // Arrange
        const futureDate = new Date('2030-01-01');
        const futureEntity = new PlantEntity(
          'PLANT001',
          'COMPANY001',
          'Future Update Plant',
          'admin',
          new Date('2023-01-01'),
          'admin',
          futureDate,
        );
        repository.update.mockResolvedValue(futureEntity);

        // Act
        const result = await usecase.execute(futureEntity);

        // Assert
        expect(repository.update).toHaveBeenCalledWith(futureEntity);
        expect(result).toEqual(futureEntity);
      });

      it('harus menangani update dengan changedDt sebelum createdDt', async () => {
        // Arrange
        const invalidDateEntity = new PlantEntity(
          'PLANT001',
          'COMPANY001',
          'Invalid Date Plant',
          'admin',
          new Date('2023-06-01'),
          'admin',
          new Date('2023-01-01'), // changedDt sebelum createdDt
        );
        repository.update.mockResolvedValue(invalidDateEntity);

        // Act
        const result = await usecase.execute(invalidDateEntity);

        // Assert
        expect(repository.update).toHaveBeenCalledWith(invalidDateEntity);
        expect(result).toEqual(invalidDateEntity);
        // Repository bertanggung jawab untuk validasi business logic
      });

      it('harus menangani update dengan nama plant kosong', async () => {
        // Arrange
        const emptyNameEntity = new PlantEntity(
          'PLANT001',
          'COMPANY001',
          '',
          'admin',
          new Date('2023-01-01'),
          'admin',
          new Date('2023-03-01'),
        );
        const validationError = new Error('Plant name cannot be empty');
        repository.update.mockRejectedValue(validationError);

        // Act & Assert
        await expect(usecase.execute(emptyNameEntity)).rejects.toThrow(
          'Plant name cannot be empty',
        );
      });

      it('harus menangani update dengan whitespace dalam plantNm', async () => {
        // Arrange
        const whitespaceEntity = new PlantEntity(
          'PLANT001',
          'COMPANY001',
          '   Plant With Spaces   ',
          'admin',
          new Date('2023-01-01'),
          'admin',
          new Date('2023-03-01'),
        );
        repository.update.mockResolvedValue(whitespaceEntity);

        // Act
        const result = await usecase.execute(whitespaceEntity);

        // Assert
        expect(repository.update).toHaveBeenCalledWith(whitespaceEntity);
        expect(result).toEqual(whitespaceEntity);
      });

      it('harus menangani update dengan user yang berbeda untuk createdBy dan changedBy', async () => {
        // Arrange
        const differentUserEntity = new PlantEntity(
          'PLANT001',
          'COMPANY001',
          'Different User Update',
          'original_creator',
          new Date('2023-01-01'),
          'different_updater',
          new Date('2023-03-01'),
        );
        repository.update.mockResolvedValue(differentUserEntity);

        // Act
        const result = await usecase.execute(differentUserEntity);

        // Assert
        expect(repository.update).toHaveBeenCalledWith(differentUserEntity);
        expect(result).toEqual(differentUserEntity);
        expect(result.createdBy).toBe('original_creator');
        expect(result.changedBy).toBe('different_updater');
      });
    });

    describe('🛡️ Vulnerability Test Cases', () => {
      it('harus meneruskan input berbahaya ke repository untuk divalidasi', async () => {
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
        repository.update.mockResolvedValue(maliciousUpdateEntity);

        // Act
        const result = await usecase.execute(maliciousUpdateEntity);

        // Assert
        expect(repository.update).toHaveBeenCalledWith(maliciousUpdateEntity);
        expect(result).toEqual(maliciousUpdateEntity);
        // Repository layer bertanggung jawab untuk sanitasi SQL
      });

      it('harus menangani update dengan XSS payload', async () => {
        // Arrange
        const xssEntity = new PlantEntity(
          'PLANT001',
          'COMPANY001',
          '<script>alert("Updated with XSS")</script>',
          '<img src=x onerror=alert("created")>',
          new Date(),
          '<iframe src="javascript:alert()">',
          new Date(),
        );
        repository.update.mockResolvedValue(xssEntity);

        // Act
        const result = await usecase.execute(xssEntity);

        // Assert
        expect(repository.update).toHaveBeenCalledWith(xssEntity);
        expect(result).toEqual(xssEntity);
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
        repository.update.mockResolvedValue(dangerousIdEntity);

        // Act
        const result = await usecase.execute(dangerousIdEntity);

        // Assert
        expect(repository.update).toHaveBeenCalledWith(dangerousIdEntity);
        expect(result).toEqual(dangerousIdEntity);
      });

      it('harus menangani NoSQL injection dalam update data', async () => {
        // Arrange
        const nosqlEntity = new PlantEntity(
          'PLANT001',
          'COMPANY001',
          '{"$set": {"plantNm": "hacked"}}',
          '{"$ne": null}',
          new Date(),
          'admin',
          new Date(),
        );
        repository.update.mockResolvedValue(nosqlEntity);

        // Act
        const result = await usecase.execute(nosqlEntity);

        // Assert
        expect(repository.update).toHaveBeenCalledWith(nosqlEntity);
        expect(result).toEqual(nosqlEntity);
      });

      it('harus menangani LDAP injection attempts', async () => {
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
        repository.update.mockResolvedValue(ldapEntity);

        // Act
        const result = await usecase.execute(ldapEntity);

        // Assert
        expect(repository.update).toHaveBeenCalledWith(ldapEntity);
        expect(result).toEqual(ldapEntity);
      });

      it('harus menangani command injection attempts', async () => {
        // Arrange
        const commandEntity = new PlantEntity(
          'PLANT001',
          'COMPANY001',
          'Plant; rm -rf /',
          'admin; cat /etc/passwd',
          new Date(),
          'admin',
          new Date(),
        );
        repository.update.mockResolvedValue(commandEntity);

        // Act
        const result = await usecase.execute(commandEntity);

        // Assert
        expect(repository.update).toHaveBeenCalledWith(commandEntity);
        expect(result).toEqual(commandEntity);
      });

      it('harus menangani path traversal attempts', async () => {
        // Arrange
        const pathEntity = new PlantEntity(
          'PLANT001',
          'COMPANY001',
          '../../../etc/passwd',
          '..\\\\windows\\\\system32',
          new Date(),
          'admin',
          new Date(),
        );
        repository.update.mockResolvedValue(pathEntity);

        // Act
        const result = await usecase.execute(pathEntity);

        // Assert
        expect(repository.update).toHaveBeenCalledWith(pathEntity);
        expect(result).toEqual(pathEntity);
      });
    });

    describe('integration scenarios', () => {
      describe('📊 Positive Integration Test Cases', () => {
        it('harus dapat melakukan update operation lengkap', async () => {
          // Arrange
          const integrationEntity = new PlantEntity(
            'INTEGRATION_PLANT',
            'COMPANY001',
            'Updated Integration Plant',
            'original_user',
            new Date('2023-01-01'),
            'update_user',
            new Date('2023-06-01'),
          );
          repository.update.mockResolvedValue(integrationEntity);

          // Act
          const result = await usecase.execute(integrationEntity);

          // Assert
          expect(repository.update).toHaveBeenCalledWith(integrationEntity);
          expect(result).toEqual(integrationEntity);
          expect(result.plantId).toBe('INTEGRATION_PLANT');
          expect(result.plantNm).toBe('Updated Integration Plant');
          expect(result.changedBy).toBe('update_user');
        });

        it('harus dapat handle multiple sequential updates', async () => {
          // Arrange
          const baseEntity = new PlantEntity(
            'PLANT001',
            'COMPANY001',
            'Original',
            'admin',
            new Date(),
            'admin',
            new Date(),
          );
          const update1 = new PlantEntity(
            'PLANT001',
            'COMPANY001',
            'Update 1',
            'admin',
            new Date(),
            'user1',
            new Date(),
          );
          const update2 = new PlantEntity(
            'PLANT001',
            'COMPANY001',
            'Update 2',
            'admin',
            new Date(),
            'user2',
            new Date(),
          );

          repository.update.mockImplementation((entity) =>
            Promise.resolve(entity),
          );

          // Act
          const result1 = await usecase.execute(update1);
          const result2 = await usecase.execute(update2);

          // Assert
          expect(result1).toEqual(update1);
          expect(result2).toEqual(update2);
          expect(repository.update).toHaveBeenCalledTimes(2);
          expect(repository.update).toHaveBeenNthCalledWith(1, update1);
          expect(repository.update).toHaveBeenNthCalledWith(2, update2);
        });

        it('harus dapat handle batch update operations', async () => {
          // Arrange
          const batchUpdates = Array.from(
            { length: 5 },
            (_, i) =>
              new PlantEntity(
                `PLANT00${i + 1}`,
                'COMPANY001',
                `Batch Update ${i + 1}`,
                'admin',
                new Date(),
                'batch_updater',
                new Date(),
              ),
          );

          repository.update.mockImplementation((entity) =>
            Promise.resolve(entity),
          );

          // Act
          const results = await Promise.all(
            batchUpdates.map((entity) => usecase.execute(entity)),
          );

          // Assert
          expect(results).toHaveLength(5);
          results.forEach((result, index) => {
            expect(result).toEqual(batchUpdates[index]);
            expect(result.plantNm).toBe(`Batch Update ${index + 1}`);
          });
          expect(repository.update).toHaveBeenCalledTimes(5);
        });
      });

      describe('❌ Negative Integration Test Cases', () => {
        it('harus menangani optimistic locking failures', async () => {
          // Arrange
          const lockingError = new Error(
            'Optimistic locking failure: entity was modified',
          );
          lockingError.name = 'OptimisticLockingError';
          repository.update.mockRejectedValue(lockingError);

          // Act & Assert
          await expect(usecase.execute(updatedPlantEntity)).rejects.toThrow(
            'Optimistic locking failure: entity was modified',
          );
        });

        it('harus menangani transaction deadlock scenarios', async () => {
          // Arrange
          const deadlockError = new Error('Transaction deadlock detected');
          deadlockError.name = 'DeadlockError';
          repository.update.mockRejectedValue(deadlockError);

          // Act & Assert
          await expect(usecase.execute(updatedPlantEntity)).rejects.toThrow(
            'Transaction deadlock detected',
          );
        });

        it('harus menangani partial update failures dalam batch', async () => {
          // Arrange
          const batchEntities = [
            new PlantEntity(
              'PLANT001',
              'COMPANY001',
              'Update 1',
              'admin',
              new Date(),
              'admin',
              new Date(),
            ),
            new PlantEntity(
              'PLANT002',
              'COMPANY001',
              'Update 2',
              'admin',
              new Date(),
              'admin',
              new Date(),
            ),
            new PlantEntity(
              'PLANT003',
              'COMPANY001',
              'Update 3',
              'admin',
              new Date(),
              'admin',
              new Date(),
            ),
          ];

          repository.update.mockImplementation((entity) => {
            if (entity.plantId === 'PLANT002') {
              return Promise.reject(new Error('Plant002 update failed'));
            }
            return Promise.resolve(entity);
          });

          // Act & Assert
          await expect(usecase.execute(batchEntities[0])).resolves.toEqual(
            batchEntities[0],
          );
          await expect(usecase.execute(batchEntities[1])).rejects.toThrow(
            'Plant002 update failed',
          );
          await expect(usecase.execute(batchEntities[2])).resolves.toEqual(
            batchEntities[2],
          );
        });

        it('harus menangani business rule violations', async () => {
          // Arrange
          const businessRuleError = new Error(
            'Business rule violation: plant name must be unique within facility',
          );
          businessRuleError.name = 'BusinessRuleViolationError';
          repository.update.mockRejectedValue(businessRuleError);

          // Act & Assert
          await expect(usecase.execute(updatedPlantEntity)).rejects.toThrow(
            'Business rule violation: plant name must be unique within facility',
          );
        });
      });
    });
  });
});
