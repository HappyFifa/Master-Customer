import { Test, TestingModule } from '@nestjs/testing';
import { MasterDefectCreateUsecase } from './MasterDefectCreateUsecase';
import { IMasterDefectRepository } from '../repository/IMasterDefectRepository';
import { MasterDefectEntity } from '../entity/MasterDefectEntity';

describe('MasterDefectCreateUsecase', () => {
  let usecase: MasterDefectCreateUsecase;
  let mockRepository: jest.Mocked<IMasterDefectRepository>;

  const mockMasterDefectRepository = {
    findAll: jest.fn(),
    findById: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MasterDefectCreateUsecase,
        {
          provide: 'IMasterDefectRepository',
          useValue: mockMasterDefectRepository,
        },
      ],
    }).compile();

    usecase = module.get<MasterDefectCreateUsecase>(MasterDefectCreateUsecase);
    mockRepository = module.get<IMasterDefectRepository>('IMasterDefectRepository') as jest.Mocked<IMasterDefectRepository>;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('execute', () => {
    it('should call repository.create with entity data and return void', async () => {
      const mockEntity = new MasterDefectEntity(1, 100, 5, 'Test Defect Description');
      mockRepository.create.mockResolvedValue();

      const result = await usecase.execute(mockEntity);

      expect(mockRepository.create).toHaveBeenCalledWith(mockEntity);
      expect(mockRepository.create).toHaveBeenCalledTimes(1);
      expect(result).toBeUndefined();
    });

    it('should handle entity with minimal required fields', async () => {
      const mockEntity = new MasterDefectEntity(1, 100, 5);
      mockRepository.create.mockResolvedValue();

      const result = await usecase.execute(mockEntity);

      expect(mockRepository.create).toHaveBeenCalledWith(mockEntity);
      expect(mockRepository.create).toHaveBeenCalledTimes(1);
      expect(result).toBeUndefined();
    });

    it('should handle entity with all fields populated', async () => {
      const mockEntity = new MasterDefectEntity(
        1, 
        100, 
        5, 
        'Complete Test Defect Description', 
        'test-guid-123'
      );
      mockRepository.create.mockResolvedValue();

      const result = await usecase.execute(mockEntity);

      expect(mockRepository.create).toHaveBeenCalledWith(mockEntity);
      expect(mockRepository.create).toHaveBeenCalledTimes(1);
      expect(result).toBeUndefined();
    });

    it('should handle entity with zero values', async () => {
      const mockEntity = new MasterDefectEntity(0, 0, 0, 'Zero Values Test');
      mockRepository.create.mockResolvedValue();

      const result = await usecase.execute(mockEntity);

      expect(mockRepository.create).toHaveBeenCalledWith(mockEntity);
      expect(mockRepository.create).toHaveBeenCalledTimes(1);
      expect(result).toBeUndefined();
    });

    it('should handle entity with negative values', async () => {
      const mockEntity = new MasterDefectEntity(-1, -100, -5, 'Negative Values Test');
      mockRepository.create.mockResolvedValue();

      const result = await usecase.execute(mockEntity);

      expect(mockRepository.create).toHaveBeenCalledWith(mockEntity);
      expect(mockRepository.create).toHaveBeenCalledTimes(1);
      expect(result).toBeUndefined();
    });

    it('should handle entity with empty string description', async () => {
      const mockEntity = new MasterDefectEntity(1, 100, 5, '');
      mockRepository.create.mockResolvedValue();

      const result = await usecase.execute(mockEntity);

      expect(mockRepository.create).toHaveBeenCalledWith(mockEntity);
      expect(mockRepository.create).toHaveBeenCalledTimes(1);
      expect(result).toBeUndefined();
    });

    it('should handle entity with very long description', async () => {
      const longDescription = 'A'.repeat(1000); // Very long string
      const mockEntity = new MasterDefectEntity(1, 100, 5, longDescription);
      mockRepository.create.mockResolvedValue();

      const result = await usecase.execute(mockEntity);

      expect(mockRepository.create).toHaveBeenCalledWith(mockEntity);
      expect(mockRepository.create).toHaveBeenCalledTimes(1);
      expect(result).toBeUndefined();
    });

    it('should handle entity with special characters in description', async () => {
      const specialDescription = 'Test with special chars: !@#$%^&*()_+-=[]{}|;:,.<>?';
      const mockEntity = new MasterDefectEntity(1, 100, 5, specialDescription);
      mockRepository.create.mockResolvedValue();

      const result = await usecase.execute(mockEntity);

      expect(mockRepository.create).toHaveBeenCalledWith(mockEntity);
      expect(mockRepository.create).toHaveBeenCalledTimes(1);
      expect(result).toBeUndefined();
    });

    it('should handle entity with undefined optional fields', async () => {
      const mockEntity = new MasterDefectEntity(1, 100, 5, undefined, undefined);
      mockRepository.create.mockResolvedValue();

      const result = await usecase.execute(mockEntity);

      expect(mockRepository.create).toHaveBeenCalledWith(mockEntity);
      expect(mockRepository.create).toHaveBeenCalledTimes(1);
      expect(result).toBeUndefined();
    });

    it('should propagate ConflictException from repository', async () => {
      const mockEntity = new MasterDefectEntity(1, 100, 5, 'Duplicate Test');
      const conflictError = new Error('Defect with the same primary key already exists');
      conflictError.name = 'ConflictException';
      
      mockRepository.create.mockRejectedValue(conflictError);

      await expect(usecase.execute(mockEntity)).rejects.toThrow('Defect with the same primary key already exists');
      expect(mockRepository.create).toHaveBeenCalledWith(mockEntity);
      expect(mockRepository.create).toHaveBeenCalledTimes(1);
    });

    it('should propagate InternalServerErrorException from repository', async () => {
      const mockEntity = new MasterDefectEntity(1, 100, 5, 'Database Error Test');
      const serverError = new Error('Failed to create master defect');
      serverError.name = 'InternalServerErrorException';
      
      mockRepository.create.mockRejectedValue(serverError);

      await expect(usecase.execute(mockEntity)).rejects.toThrow('Failed to create master defect');
      expect(mockRepository.create).toHaveBeenCalledWith(mockEntity);
      expect(mockRepository.create).toHaveBeenCalledTimes(1);
    });

    it('should propagate any unexpected error from repository', async () => {
      const mockEntity = new MasterDefectEntity(1, 100, 5, 'Unexpected Error Test');
      const unexpectedError = new Error('Unexpected database connection error');
      
      mockRepository.create.mockRejectedValue(unexpectedError);

      await expect(usecase.execute(mockEntity)).rejects.toThrow('Unexpected database connection error');
      expect(mockRepository.create).toHaveBeenCalledWith(mockEntity);
      expect(mockRepository.create).toHaveBeenCalledTimes(1);
    });

    it('should handle network timeout errors from repository', async () => {
      const mockEntity = new MasterDefectEntity(1, 100, 5, 'Network Timeout Test');
      const timeoutError = new Error('Request timeout');
      timeoutError.name = 'TimeoutError';
      
      mockRepository.create.mockRejectedValue(timeoutError);

      await expect(usecase.execute(mockEntity)).rejects.toThrow('Request timeout');
      expect(mockRepository.create).toHaveBeenCalledWith(mockEntity);
      expect(mockRepository.create).toHaveBeenCalledTimes(1);
    });
  });

  describe('constructor', () => {
    it('should be defined and properly injected', () => {
      expect(usecase).toBeDefined();
      expect(usecase).toBeInstanceOf(MasterDefectCreateUsecase);
    });

    it('should have execute method', () => {
      expect(usecase.execute).toBeDefined();
      expect(typeof usecase.execute).toBe('function');
    });
  });

  describe('dependency injection', () => {
    it('should inject repository with correct token', async () => {
      // Create a new module to test dependency injection
      const testModule: TestingModule = await Test.createTestingModule({
        providers: [
          MasterDefectCreateUsecase,
          {
            provide: 'IMasterDefectRepository',
            useValue: mockMasterDefectRepository,
          },
        ],
      }).compile();

      const testUsecase = testModule.get<MasterDefectCreateUsecase>(MasterDefectCreateUsecase);
      const testRepository = testModule.get<IMasterDefectRepository>('IMasterDefectRepository');

      expect(testUsecase).toBeDefined();
      expect(testRepository).toBeDefined();
      expect(testRepository).toBe(mockMasterDefectRepository);
    });

    it('should fail if repository is not provided', async () => {
      // Test that the usecase requires the repository dependency
      await expect(async () => {
        const testModule: TestingModule = await Test.createTestingModule({
          providers: [
            MasterDefectCreateUsecase,
            // Missing repository provider
          ],
        }).compile();
      }).rejects.toThrow();
    });
  });

  describe('integration behavior', () => {
    it('should act as a simple delegation layer', async () => {
      const mockEntity = new MasterDefectEntity(1, 100, 5, 'Integration Test');
      mockRepository.create.mockResolvedValue();

      // Execute the usecase
      await usecase.execute(mockEntity);

      // Verify it only calls repository.create and nothing else
      expect(mockRepository.create).toHaveBeenCalledTimes(1);
      expect(mockRepository.findAll).not.toHaveBeenCalled();
      expect(mockRepository.findById).not.toHaveBeenCalled();
      expect(mockRepository.update).not.toHaveBeenCalled();
      expect(mockRepository.delete).not.toHaveBeenCalled();
    });

    it('should maintain the entity object integrity', async () => {
      const originalEntity = new MasterDefectEntity(1, 100, 5, 'Integrity Test', 'guid-123');
      mockRepository.create.mockResolvedValue();

      await usecase.execute(originalEntity);

      // Verify the exact same entity object was passed to repository
      const calledWith = mockRepository.create.mock.calls[0][0];
      expect(calledWith).toBe(originalEntity); // Same reference
      expect(calledWith.areaId).toBe(originalEntity.areaId);
      expect(calledWith.dfctId).toBe(originalEntity.dfctId);
      expect(calledWith.idfctNo).toBe(originalEntity.idfctNo);
      expect(calledWith.idfct).toBe(originalEntity.idfct);
      expect(calledWith.rowguid).toBe(originalEntity.rowguid);
    });
  });
});
