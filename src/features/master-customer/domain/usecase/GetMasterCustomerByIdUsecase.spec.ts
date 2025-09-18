/* eslint-disable @typescript-eslint/unbound-method */

import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { GetCustomerByIdUsecase } from './GetMasterCustomerByIdUsecase';
import { ICustomerRepository } from '../repository/IMasterCustomerRepository';
import { CustomerEntity } from '../entity/MasterCustomerEntity';

describe('GetCustomerByIdUsecase', () => {
  let usecase: GetCustomerByIdUsecase;
  let mockRepository: jest.Mocked<ICustomerRepository>;

  const mockCustomerEntity = new CustomerEntity(
    'CUST001',
    'COMP001',
    'Test Customer',
    'admin',
    new Date('2023-01-01'),
    'admin',
    new Date('2023-01-01'),
  );

  beforeEach(async () => {
    const mockRepo = {
      findById: jest.fn(),
      findAll: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetCustomerByIdUsecase,
        {
          provide: 'ICustomerRepository',
          useValue: mockRepo,
        },
      ],
    }).compile();

    usecase = module.get<GetCustomerByIdUsecase>(GetCustomerByIdUsecase);
    mockRepository = module.get('ICustomerRepository');
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('execute', () => {
    describe('successful scenarios', () => {
      it('should return customer when found by valid ID', async () => {
        mockRepository.findById.mockResolvedValue(mockCustomerEntity);

        const result = await usecase.execute('CUST001');

        expect(mockRepository.findById).toHaveBeenCalledWith('CUST001');
        expect(result).toEqual(mockCustomerEntity);
        expect(result.customerId).toBe('CUST001');
        expect(result.customerNm).toBe('Test Customer');
      });

      it('should return customer with all properties intact', async () => {
        mockRepository.findById.mockResolvedValue(mockCustomerEntity);

        const result = await usecase.execute('CUST001');

        expect(result.customerId).toBe(mockCustomerEntity.customerId);
        expect(result.companyId).toBe(mockCustomerEntity.companyId);
        expect(result.customerNm).toBe(mockCustomerEntity.customerNm);
        expect(result.createdBy).toBe(mockCustomerEntity.createdBy);
        expect(result.createdDt).toEqual(mockCustomerEntity.createdDt);
        expect(result.changedBy).toBe(mockCustomerEntity.changedBy);
        expect(result.changedDt).toEqual(mockCustomerEntity.changedDt);
      });

      it('should handle customer ID with special characters', async () => {
        const specialEntity = new CustomerEntity(
          'CUST-001_@#',
          'COMP001',
          'Special Customer',
          'admin',
          new Date(),
          'admin',
          new Date(),
        );
        mockRepository.findById.mockResolvedValue(specialEntity);

        const result = await usecase.execute('CUST-001_@#');

        expect(mockRepository.findById).toHaveBeenCalledWith('CUST-001_@#');
        expect(result).toEqual(specialEntity);
      });

      it('should handle customer ID with numbers only', async () => {
        const numericEntity = new CustomerEntity(
          '123456',
          'COMP001',
          'Numeric Customer',
          'admin',
          new Date(),
          'admin',
          new Date(),
        );
        mockRepository.findById.mockResolvedValue(numericEntity);

        const result = await usecase.execute('123456');

        expect(result.customerId).toBe('123456');
      });

      it('should handle long customer ID', async () => {
        const longId = 'VERY_LONG_CUSTOMER_ID_WITH_MANY_CHARACTERS_123456789';
        const longIdEntity = new CustomerEntity(
          longId,
          'COMP001',
          'Long ID Customer',
          'admin',
          new Date(),
          'admin',
          new Date(),
        );
        mockRepository.findById.mockResolvedValue(longIdEntity);

        const result = await usecase.execute(longId);

        expect(result.customerId).toBe(longId);
      });

      it('should handle customer with unicode characters in name', async () => {
        const unicodeEntity = new CustomerEntity(
          'CUST001',
          'COMP001',
          'Müller & Søn Åpfel 中文 العربية',
          'admin',
          new Date(),
          'admin',
          new Date(),
        );
        mockRepository.findById.mockResolvedValue(unicodeEntity);

        const result = await usecase.execute('CUST001');

        expect(result.customerNm).toBe('Müller & Søn Åpfel 中文 العربية');
      });

      it('should handle customer with very long name', async () => {
        const longName = 'A'.repeat(500);
        const longNameEntity = new CustomerEntity(
          'CUST001',
          'COMP001',
          longName,
          'admin',
          new Date(),
          'admin',
          new Date(),
        );
        mockRepository.findById.mockResolvedValue(longNameEntity);

        const result = await usecase.execute('CUST001');

        expect(result.customerNm).toBe(longName);
      });

      it('should handle customer with past creation date', async () => {
        const pastDate = new Date('1990-01-01');
        const pastEntity = new CustomerEntity(
          'CUST001',
          'COMP001',
          'Old Customer',
          'admin',
          pastDate,
          'admin',
          pastDate,
        );
        mockRepository.findById.mockResolvedValue(pastEntity);

        const result = await usecase.execute('CUST001');

        expect(result.createdDt).toEqual(pastDate);
      });

      it('should handle customer with future dates', async () => {
        const futureDate = new Date('2030-12-31');
        const futureEntity = new CustomerEntity(
          'CUST001',
          'COMP001',
          'Future Customer',
          'admin',
          futureDate,
          'admin',
          futureDate,
        );
        mockRepository.findById.mockResolvedValue(futureEntity);

        const result = await usecase.execute('CUST001');

        expect(result.createdDt).toEqual(futureDate);
        expect(result.changedDt).toEqual(futureDate);
      });

      it('should handle customer with different created and changed users', async () => {
        const mixedEntity = new CustomerEntity(
          'CUST001',
          'COMP001',
          'Mixed User Customer',
          'creator_user',
          new Date('2023-01-01'),
          'modifier_user',
          new Date('2023-06-01'),
        );
        mockRepository.findById.mockResolvedValue(mixedEntity);

        const result = await usecase.execute('CUST001');

        expect(result.createdBy).toBe('creator_user');
        expect(result.changedBy).toBe('modifier_user');
        expect(result.createdDt).not.toEqual(result.changedDt);
      });
    });

    describe('error scenarios', () => {
      it('should throw NotFoundException when customer not found', async () => {
        mockRepository.findById.mockResolvedValue(null);

        await expect(usecase.execute('NONEXISTENT')).rejects.toThrow(
          NotFoundException,
        );
        await expect(usecase.execute('NONEXISTENT')).rejects.toThrow(
          'Customer tidak ditemukan',
        );
      });

      it('should throw NotFoundException for empty string ID', async () => {
        mockRepository.findById.mockResolvedValue(null);

        await expect(usecase.execute('')).rejects.toThrow(NotFoundException);
        expect(mockRepository.findById).toHaveBeenCalledWith('');
      });

      it('should throw NotFoundException for undefined customer', async () => {
        mockRepository.findById.mockResolvedValue(undefined as any);

        await expect(usecase.execute('CUST001')).rejects.toThrow(
          NotFoundException,
        );
      });

      it('should handle repository errors and propagate them', async () => {
        const dbError = new Error('Database connection failed');
        mockRepository.findById.mockRejectedValue(dbError);

        await expect(usecase.execute('CUST001')).rejects.toThrow(
          'Database connection failed',
        );
      });

      it('should handle timeout errors', async () => {
        const timeoutError = new Error('Query timeout');
        mockRepository.findById.mockRejectedValue(timeoutError);

        await expect(usecase.execute('CUST001')).rejects.toThrow(
          'Query timeout',
        );
      });

      it('should handle network errors', async () => {
        const networkError = new Error('Network unavailable');
        mockRepository.findById.mockRejectedValue(networkError);

        await expect(usecase.execute('CUST001')).rejects.toThrow(
          'Network unavailable',
        );
      });

      it('should handle validation errors from repository', async () => {
        const validationError = new Error('Invalid ID format');
        mockRepository.findById.mockRejectedValue(validationError);

        await expect(usecase.execute('INVALID_ID')).rejects.toThrow(
          'Invalid ID format',
        );
      });

      it('should handle permission errors', async () => {
        const permissionError = new Error('Access denied');
        mockRepository.findById.mockRejectedValue(permissionError);

        await expect(usecase.execute('CUST001')).rejects.toThrow(
          'Access denied',
        );
      });
    });

    describe('edge cases', () => {
      it('should handle whitespace-only ID', async () => {
        mockRepository.findById.mockResolvedValue(null);

        await expect(usecase.execute('   ')).rejects.toThrow(NotFoundException);
        expect(mockRepository.findById).toHaveBeenCalledWith('   ');
      });

      it('should handle tab characters in ID', async () => {
        mockRepository.findById.mockResolvedValue(null);

        await expect(usecase.execute('\t\t')).rejects.toThrow(
          NotFoundException,
        );
        expect(mockRepository.findById).toHaveBeenCalledWith('\t\t');
      });

      it('should handle newline characters in ID', async () => {
        mockRepository.findById.mockResolvedValue(null);

        await expect(usecase.execute('\n\r')).rejects.toThrow(
          NotFoundException,
        );
        expect(mockRepository.findById).toHaveBeenCalledWith('\n\r');
      });

      it('should handle null-like string ID', async () => {
        mockRepository.findById.mockResolvedValue(null);

        await expect(usecase.execute('null')).rejects.toThrow(
          NotFoundException,
        );
        expect(mockRepository.findById).toHaveBeenCalledWith('null');
      });

      it('should handle undefined-like string ID', async () => {
        mockRepository.findById.mockResolvedValue(null);

        await expect(usecase.execute('undefined')).rejects.toThrow(
          NotFoundException,
        );
        expect(mockRepository.findById).toHaveBeenCalledWith('undefined');
      });

      it('should handle SQL injection attempt in ID', async () => {
        const sqlInjection = "'; DROP TABLE customers; --";
        mockRepository.findById.mockResolvedValue(null);

        await expect(usecase.execute(sqlInjection)).rejects.toThrow(
          NotFoundException,
        );
        expect(mockRepository.findById).toHaveBeenCalledWith(sqlInjection);
      });

      it('should handle XSS attempt in ID', async () => {
        const xssAttempt = '<script>alert("xss")</script>';
        mockRepository.findById.mockResolvedValue(null);

        await expect(usecase.execute(xssAttempt)).rejects.toThrow(
          NotFoundException,
        );
        expect(mockRepository.findById).toHaveBeenCalledWith(xssAttempt);
      });

      it('should handle very long ID', async () => {
        const veryLongId = 'A'.repeat(10000);
        mockRepository.findById.mockResolvedValue(null);

        await expect(usecase.execute(veryLongId)).rejects.toThrow(
          NotFoundException,
        );
        expect(mockRepository.findById).toHaveBeenCalledWith(veryLongId);
      });

      it('should handle ID with emoji', async () => {
        const emojiId = 'CUST001🚀😀🎉';
        mockRepository.findById.mockResolvedValue(null);

        await expect(usecase.execute(emojiId)).rejects.toThrow(
          NotFoundException,
        );
        expect(mockRepository.findById).toHaveBeenCalledWith(emojiId);
      });

      it('should handle ID with control characters', async () => {
        const controlChars = 'CUST\x00\x01\x02';
        mockRepository.findById.mockResolvedValue(null);

        await expect(usecase.execute(controlChars)).rejects.toThrow(
          NotFoundException,
        );
        expect(mockRepository.findById).toHaveBeenCalledWith(controlChars);
      });
    });

    describe('performance and behavior', () => {
      it('should call repository.findById exactly once', async () => {
        mockRepository.findById.mockResolvedValue(mockCustomerEntity);

        await usecase.execute('CUST001');

        expect(mockRepository.findById).toHaveBeenCalledTimes(1);
      });

      it('should not modify the customer entity returned from repository', async () => {
        const originalEntity = new CustomerEntity(
          'CUST001',
          'COMP001',
          'Original Customer',
          'admin',
          new Date('2023-01-01'),
          'admin',
          new Date('2023-01-01'),
        );
        mockRepository.findById.mockResolvedValue(originalEntity);

        const result = await usecase.execute('CUST001');

        expect(result).toBe(originalEntity); // Same reference
        expect(result).toEqual(originalEntity); // Same values
      });

      it('should handle multiple concurrent calls correctly', async () => {
        const entity1 = new CustomerEntity(
          'CUST001',
          'COMP001',
          'Customer 1',
          'admin',
          new Date(),
          'admin',
          new Date(),
        );
        const entity2 = new CustomerEntity(
          'CUST002',
          'COMP001',
          'Customer 2',
          'admin',
          new Date(),
          'admin',
          new Date(),
        );

        mockRepository.findById
          .mockResolvedValueOnce(entity1)
          .mockResolvedValueOnce(entity2);

        const [result1, result2] = await Promise.all([
          usecase.execute('CUST001'),
          usecase.execute('CUST002'),
        ]);

        expect(result1.customerId).toBe('CUST001');
        expect(result2.customerId).toBe('CUST002');
        expect(mockRepository.findById).toHaveBeenCalledTimes(2);
      });

      it('should handle rapid sequential calls', async () => {
        mockRepository.findById.mockResolvedValue(mockCustomerEntity);

        const results: CustomerEntity[] = [];
        for (let i = 0; i < 10; i++) {
          results.push(await usecase.execute('CUST001'));
        }

        expect(results).toHaveLength(10);
        expect(mockRepository.findById).toHaveBeenCalledTimes(10);
        results.forEach((result) => {
          expect(result.customerId).toBe('CUST001');
        });
      });

      it('should maintain correct execution order', async () => {
        const callOrder: string[] = [];
        mockRepository.findById.mockImplementation(async (id: string) => {
          callOrder.push(id);
          return mockCustomerEntity;
        });

        await usecase.execute('FIRST');
        await usecase.execute('SECOND');
        await usecase.execute('THIRD');

        expect(callOrder).toEqual(['FIRST', 'SECOND', 'THIRD']);
      });
    });

    describe('data integrity', () => {
      it('should preserve Date objects without modification', async () => {
        const specificDate = new Date('2023-05-15T10:30:00.000Z');
        const entityWithSpecificDate = new CustomerEntity(
          'CUST001',
          'COMP001',
          'Date Customer',
          'admin',
          specificDate,
          'admin',
          specificDate,
        );
        mockRepository.findById.mockResolvedValue(entityWithSpecificDate);

        const result = await usecase.execute('CUST001');

        expect(result.createdDt).toEqual(specificDate);
        expect(result.changedDt).toEqual(specificDate);
        expect(result.createdDt.getTime()).toBe(specificDate.getTime());
      });

      it('should handle customers with null-like property values', async () => {
        const nullishEntity = new CustomerEntity(
          'CUST001',
          '',
          '',
          '',
          new Date(),
          '',
          new Date(),
        );
        mockRepository.findById.mockResolvedValue(nullishEntity);

        const result = await usecase.execute('CUST001');

        expect(result.companyId).toBe('');
        expect(result.customerNm).toBe('');
        expect(result.createdBy).toBe('');
        expect(result.changedBy).toBe('');
      });

      it('should handle boundary date values', async () => {
        const minDate = new Date(-8640000000000000); // JavaScript min date
        const maxDate = new Date(8640000000000000); // JavaScript max date
        const boundaryEntity = new CustomerEntity(
          'CUST001',
          'COMP001',
          'Boundary Customer',
          'admin',
          minDate,
          'admin',
          maxDate,
        );
        mockRepository.findById.mockResolvedValue(boundaryEntity);

        const result = await usecase.execute('CUST001');

        expect(result.createdDt).toEqual(minDate);
        expect(result.changedDt).toEqual(maxDate);
      });

      it('should handle customer with zero-length strings', async () => {
        const zeroLengthEntity = new CustomerEntity(
          'CUST001',
          '',
          '',
          '',
          new Date(),
          '',
          new Date(),
        );
        mockRepository.findById.mockResolvedValue(zeroLengthEntity);

        const result = await usecase.execute('CUST001');

        expect(result.companyId).toBe('');
        expect(result.customerNm).toBe('');
        expect(result.createdBy).toBe('');
        expect(result.changedBy).toBe('');
      });
    });

    describe('dependency injection', () => {
      it('should be properly instantiated', () => {
        expect(usecase).toBeDefined();
        expect(usecase).toBeInstanceOf(GetCustomerByIdUsecase);
      });

      it('should have repository dependency injected', () => {
        expect(mockRepository).toBeDefined();
      });

      it('should use the injected repository', async () => {
        mockRepository.findById.mockResolvedValue(mockCustomerEntity);

        await usecase.execute('CUST001');

        expect(mockRepository.findById).toHaveBeenCalled();
      });
    });

    describe('error message validation', () => {
      it('should throw exact error message for not found case', async () => {
        mockRepository.findById.mockResolvedValue(null);

        try {
          await usecase.execute('NOTFOUND');
          fail('Should have thrown NotFoundException');
        } catch (error) {
          expect(error).toBeInstanceOf(NotFoundException);
          expect(error.message).toBe('Customer tidak ditemukan');
        }
      });

      it('should preserve original error messages from repository', async () => {
        const customError = new Error('Custom repository error');
        mockRepository.findById.mockRejectedValue(customError);

        try {
          await usecase.execute('CUST001');
          fail('Should have thrown custom error');
        } catch (error) {
          expect(error.message).toBe('Custom repository error');
        }
      });
    });

    describe('input validation passthrough', () => {
      it('should pass through exact ID to repository', async () => {
        const testId = 'EXACT_TEST_ID_123';
        mockRepository.findById.mockResolvedValue(mockCustomerEntity);

        await usecase.execute(testId);

        expect(mockRepository.findById).toHaveBeenCalledWith(testId);
      });

      it('should not trim or modify input ID', async () => {
        const untrimmedId = '  UNTRIMMED_ID  ';
        mockRepository.findById.mockResolvedValue(null);

        await expect(usecase.execute(untrimmedId)).rejects.toThrow();

        expect(mockRepository.findById).toHaveBeenCalledWith(untrimmedId);
      });

      it('should pass through special characters unchanged', async () => {
        const specialId = 'ID!@#$%^&*()_+-=[]{}|;:,.<>?';
        mockRepository.findById.mockResolvedValue(null);

        await expect(usecase.execute(specialId)).rejects.toThrow();

        expect(mockRepository.findById).toHaveBeenCalledWith(specialId);
      });
    });
  });
});
