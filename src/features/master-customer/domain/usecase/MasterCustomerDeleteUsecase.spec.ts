import { Test, TestingModule } from '@nestjs/testing';
/* eslint-disable @typescript-eslint/unbound-method */

import { CustomerDeleteUsecase } from './MasterCustomerDeleteUsecase';
import { ICustomerRepository } from '../repository/IMasterCustomerRepository';

describe('CustomerDeleteUsecase', () => {
  let usecase: CustomerDeleteUsecase;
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
        CustomerDeleteUsecase,
        { provide: 'ICustomerRepository', useValue: mockRepository },
      ],
    }).compile();

    usecase = module.get<CustomerDeleteUsecase>(CustomerDeleteUsecase);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('execute', () => {
    it('should successfully delete an existing customer', async () => {
      // Arrange
      const customerId = 'CUST001';
      mockRepository.delete.mockResolvedValue(undefined);

      // Act
      await usecase.execute(customerId);

      // Assert
      expect(mockRepository.delete).toHaveBeenCalledWith(customerId);
      expect(mockRepository.delete).toHaveBeenCalledTimes(1);
    });

    it('should throw error when customer not found', async () => {
      // Arrange
      const customerId = 'NOTFOUND';
      const notFoundError = new Error('Customer tidak ditemukan');
      mockRepository.delete.mockRejectedValue(notFoundError);

      // Act & Assert
      await expect(usecase.execute(customerId)).rejects.toThrow(
        'Customer tidak ditemukan',
      );
      expect(mockRepository.delete).toHaveBeenCalledWith(customerId);
      expect(mockRepository.delete).toHaveBeenCalledTimes(1);
    });

    it('should throw error when repository delete fails', async () => {
      // Arrange
      const customerId = 'CUST001';
      const mockError = new Error('Database connection failed');
      mockRepository.delete.mockRejectedValue(mockError);

      // Act & Assert
      await expect(usecase.execute(customerId)).rejects.toThrow(
        'Database connection failed',
      );
      expect(mockRepository.delete).toHaveBeenCalledWith(customerId);
    });

    it('should handle foreign key constraint errors', async () => {
      // Arrange
      const customerId = 'CUST001';
      const constraintError = new Error(
        'Cannot delete customer with existing orders',
      );
      mockRepository.delete.mockRejectedValue(constraintError);

      // Act & Assert
      await expect(usecase.execute(customerId)).rejects.toThrow(
        'Cannot delete customer with existing orders',
      );
      expect(mockRepository.delete).toHaveBeenCalledWith(customerId);
    });

    it('should handle invalid customer ID format', async () => {
      // Arrange
      const invalidCustomerId = '';
      const validationError = new Error('Customer ID is required');
      mockRepository.delete.mockRejectedValue(validationError);

      // Act & Assert
      await expect(usecase.execute(invalidCustomerId)).rejects.toThrow(
        'Customer ID is required',
      );
      expect(mockRepository.delete).toHaveBeenCalledWith(invalidCustomerId);
    });
  });
});
