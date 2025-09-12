import { Test, TestingModule } from '@nestjs/testing';
/* eslint-disable @typescript-eslint/unbound-method */

import { CustomerCreateUsecase } from './MasterCustomerCreateUsecase';
import { ICustomerRepository } from '../repository/IMasterCustomerRepository';
import { CustomerEntity } from '../entity/MasterCustomerEntity';

describe('CustomerCreateUsecase', () => {
  let usecase: CustomerCreateUsecase;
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
        CustomerCreateUsecase,
        { provide: 'ICustomerRepository', useValue: mockRepository },
      ],
    }).compile();

    usecase = module.get<CustomerCreateUsecase>(CustomerCreateUsecase);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('execute', () => {
    it('should successfully create a new customer', async () => {
      // Arrange
      const customerData = new CustomerEntity(
        'CUST001',
        'COMP001',
        'PT. Test Customer Indonesia',
        'admin',
        new Date('2023-01-01'),
        'admin',
        new Date('2023-01-01'),
      );

      const expectedResult = new CustomerEntity(
        'CUST001',
        'COMP001',
        'PT. Test Customer Indonesia',
        'admin',
        new Date('2023-01-01'),
        'admin',
        new Date('2023-01-01'),
      );

      mockRepository.create.mockResolvedValue(expectedResult);

      // Act
      const result = await usecase.execute(customerData);

      // Assert
      expect(result).toEqual(expectedResult);
      expect(mockRepository.create).toHaveBeenCalledWith(customerData);
      expect(mockRepository.create).toHaveBeenCalledTimes(1);
    });

    it('should throw error when repository create fails', async () => {
      // Arrange
      const customerData = new CustomerEntity(
        'CUST001',
        'COMP001',
        'PT. Test Customer Indonesia',
        'admin',
        new Date('2023-01-01'),
        'admin',
        new Date('2023-01-01'),
      );

      const mockError = new Error('Database connection failed');
      mockRepository.create.mockRejectedValue(mockError);

      // Act & Assert
      await expect(usecase.execute(customerData)).rejects.toThrow(
        'Database connection failed',
      );
      expect(mockRepository.create).toHaveBeenCalledWith(customerData);
      expect(mockRepository.create).toHaveBeenCalledTimes(1);
    });

    it('should handle unique constraint violation error', async () => {
      // Arrange
      const customerData = new CustomerEntity(
        'CUST001',
        'COMP001',
        'PT. Test Customer Indonesia',
        'admin',
        new Date('2023-01-01'),
        'admin',
        new Date('2023-01-01'),
      );

      const uniqueError = new Error('Unique constraint violation');
      mockRepository.create.mockRejectedValue(uniqueError);

      // Act & Assert
      await expect(usecase.execute(customerData)).rejects.toThrow(
        'Unique constraint violation',
      );
      expect(mockRepository.create).toHaveBeenCalledWith(customerData);
    });
  });
});
