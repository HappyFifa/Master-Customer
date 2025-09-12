import { Test, TestingModule } from '@nestjs/testing';
/* eslint-disable @typescript-eslint/unbound-method */

import { CustomerUpdateUsecase } from './MasterCustomerUpdateUsecase';
import { ICustomerRepository } from '../repository/IMasterCustomerRepository';
import { CustomerEntity } from '../entity/MasterCustomerEntity';

describe('CustomerUpdateUsecase', () => {
  let usecase: CustomerUpdateUsecase;
  let mockRepository: jest.Mocked<ICustomerRepository>;

  beforeEach(async () => {
    mockRepository = {
      findAll: jest.fn(),
      findById: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CustomerUpdateUsecase,
        { provide: 'ICustomerRepository', useValue: mockRepository },
      ],
    }).compile();

    usecase = module.get<CustomerUpdateUsecase>(CustomerUpdateUsecase);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('execute', () => {
    it('should successfully update an existing customer', async () => {
      // Arrange
      const customerData = new CustomerEntity(
        'CUST001',
        'COMP001',
        'PT. Updated Customer Name',
        'admin',
        new Date('2023-01-01'),
        'updater',
        new Date('2023-02-01'),
      );

      const expectedResult = new CustomerEntity(
        'CUST001',
        'COMP001',
        'PT. Updated Customer Name',
        'admin',
        new Date('2023-01-01'),
        'updater',
        new Date('2023-02-01'),
      );

      mockRepository.update.mockResolvedValue(expectedResult);

      // Act
      const result = await usecase.execute(customerData);

      // Assert
      expect(result).toEqual(expectedResult);
      expect(mockRepository.update).toHaveBeenCalledWith(customerData);
      expect(mockRepository.update).toHaveBeenCalledTimes(1);
    });

    it('should throw error when customer not found', async () => {
      // Arrange
      const customerData = new CustomerEntity(
        'NOTFOUND',
        'COMP001',
        'PT. Non-existent Customer',
        'admin',
        new Date('2023-01-01'),
        'updater',
        new Date('2023-02-01'),
      );

      const notFoundError = new Error('Customer tidak ditemukan');
      mockRepository.update.mockRejectedValue(notFoundError);

      // Act & Assert
      await expect(usecase.execute(customerData)).rejects.toThrow(
        'Customer tidak ditemukan',
      );
      expect(mockRepository.update).toHaveBeenCalledWith(customerData);
      expect(mockRepository.update).toHaveBeenCalledTimes(1);
    });

    it('should throw error when repository update fails', async () => {
      // Arrange
      const customerData = new CustomerEntity(
        'CUST001',
        'COMP001',
        'PT. Updated Customer Name',
        'admin',
        new Date('2023-01-01'),
        'updater',
        new Date('2023-02-01'),
      );

      const mockError = new Error('Database connection failed');
      mockRepository.update.mockRejectedValue(mockError);

      // Act & Assert
      await expect(usecase.execute(customerData)).rejects.toThrow(
        'Database connection failed',
      );
      expect(mockRepository.update).toHaveBeenCalledWith(customerData);
    });

    it('should handle validation errors', async () => {
      // Arrange
      const customerData = new CustomerEntity(
        'CUST001',
        'COMP001',
        '', // Invalid empty name
        'admin',
        new Date('2023-01-01'),
        'updater',
        new Date('2023-02-01'),
      );

      const validationError = new Error('Customer name cannot be empty');
      mockRepository.update.mockRejectedValue(validationError);

      // Act & Assert
      await expect(usecase.execute(customerData)).rejects.toThrow(
        'Customer name cannot be empty',
      );
      expect(mockRepository.update).toHaveBeenCalledWith(customerData);
    });
  });
});
