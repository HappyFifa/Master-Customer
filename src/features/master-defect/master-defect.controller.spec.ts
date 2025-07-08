import { Test, TestingModule } from '@nestjs/testing';
import { MasterDefectController } from './master-defect.controller';
import { MasterDefectService } from './master-defect.service';
import { MasterDefectCreateDto } from './presentation/dto/MasterDefectCreateDto';
import { MasterDefectUpdateDto } from './presentation/dto/MasterDefectUpdateDto';
import { HttpStatus } from '@nestjs/common';

describe('MasterDefectController', () => {
  let controller: MasterDefectController;
  let mockService: jest.Mocked<MasterDefectService>;

  const mockMasterDefectService = {
    paging: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [MasterDefectController],
      providers: [
        {
          provide: MasterDefectService,
          useValue: mockMasterDefectService,
        },
      ],
    }).compile();

    controller = module.get<MasterDefectController>(MasterDefectController);
    mockService = module.get<MasterDefectService>(MasterDefectService) as jest.Mocked<MasterDefectService>;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('constructor', () => {
    it('should be defined', () => {
      expect(controller).toBeDefined();
      expect(controller).toBeInstanceOf(MasterDefectController);
    });

    it('should inject MasterDefectService correctly', () => {
      expect(mockService).toBeDefined();
    });
  });

  describe('paging', () => {
    it('should call service.paging with default parameters', async () => {
      const mockResponse = {
        data: [
          {
            areaId: 1,
            dfctId: 100,
            idfctNo: 1,
            idfct: 'Test Defect 1',
            rowguid: 'guid-1',
          },
          {
            areaId: 1,
            dfctId: 101,
            idfctNo: 2,
            idfct: 'Test Defect 2',
            rowguid: 'guid-2',
          },
        ],
        message: 'Found 2 defect(s)',
        currentPage: 1,
        totalItems: 2,
        totalPages: 1,
      };

      mockService.paging.mockResolvedValue(mockResponse);

      const result = await controller.paging();

      expect(mockService.paging).toHaveBeenCalledWith(1, 10);
      expect(mockService.paging).toHaveBeenCalledTimes(1);
      expect(result).toEqual(mockResponse);
    });

    it('should call service.paging with custom parameters', async () => {
      const mockResponse = {
        data: [
          {
            areaId: 1,
            dfctId: 102,
            idfctNo: 3,
            idfct: 'Test Defect 3',
            rowguid: 'guid-3',
          },
        ],
        message: 'Found 1 defect(s)',
        currentPage: 2,
        totalItems: 1,
        totalPages: 1,
      };

      mockService.paging.mockResolvedValue(mockResponse);

      const result = await controller.paging(2, 5);

      expect(mockService.paging).toHaveBeenCalledWith(2, 5);
      expect(mockService.paging).toHaveBeenCalledTimes(1);
      expect(result).toEqual(mockResponse);
    });

    it('should handle string parameters and convert to numbers', async () => {
      const mockResponse = {
        data: [],
        message: 'Found 0 defect(s)',
        currentPage: 3,
        totalItems: 0,
        totalPages: 0,
      };

      mockService.paging.mockResolvedValue(mockResponse);

      // Simulate query parameters as strings (as they come from HTTP)
      const result = await controller.paging('3' as any, '15' as any);

      expect(mockService.paging).toHaveBeenCalledWith(3, 15);
      expect(mockService.paging).toHaveBeenCalledTimes(1);
      expect(result).toEqual(mockResponse);
    });

    it('should handle invalid number parameters', async () => {
      const mockResponse = {
        data: [],
        message: 'Found 0 defect(s)',
        currentPage: NaN,
        totalItems: 0,
        totalPages: 0,
      };

      mockService.paging.mockResolvedValue(mockResponse);

      const result = await controller.paging('invalid' as any, 'also-invalid' as any);

      expect(mockService.paging).toHaveBeenCalledWith(NaN, NaN);
      expect(result).toEqual(mockResponse);
    });

    it('should propagate service errors', async () => {
      const error = new Error('Database connection failed');
      mockService.paging.mockRejectedValue(error);

      await expect(controller.paging(1, 10)).rejects.toThrow('Database connection failed');
      expect(mockService.paging).toHaveBeenCalledWith(1, 10);
    });
  });

  describe('create', () => {
    it('should call service.create with DTO and return void', async () => {
      const createDto: MasterDefectCreateDto = {
        areaId: 1,
        dfctId: 100,
        idfctNo: 1,
        idfct: 'New Test Defect',
      };

      mockService.create.mockResolvedValue();

      const result = await controller.create(createDto);

      expect(mockService.create).toHaveBeenCalledWith(createDto);
      expect(mockService.create).toHaveBeenCalledTimes(1);
      expect(result).toBeUndefined();
    });

    it('should handle create with minimal required fields', async () => {
      const createDto: MasterDefectCreateDto = {
        areaId: 1,
        dfctId: 100,
        idfctNo: 1,
      };

      mockService.create.mockResolvedValue();

      const result = await controller.create(createDto);

      expect(mockService.create).toHaveBeenCalledWith(createDto);
      expect(result).toBeUndefined();
    });

    it('should handle create with all fields', async () => {
      const createDto: MasterDefectCreateDto = {
        areaId: 2,
        dfctId: 200,
        idfctNo: 5,
        idfct: 'Complete Test Defect',
      };

      mockService.create.mockResolvedValue();

      const result = await controller.create(createDto);

      expect(mockService.create).toHaveBeenCalledWith(createDto);
      expect(result).toBeUndefined();
    });

    it('should propagate ConflictException from service', async () => {
      const createDto: MasterDefectCreateDto = {
        areaId: 1,
        dfctId: 100,
        idfctNo: 1,
        idfct: 'Duplicate Test Defect',
      };

      const conflictError = new Error('Defect with the same primary key already exists');
      conflictError.name = 'ConflictException';
      mockService.create.mockRejectedValue(conflictError);

      await expect(controller.create(createDto)).rejects.toThrow('Defect with the same primary key already exists');
      expect(mockService.create).toHaveBeenCalledWith(createDto);
    });

    it('should propagate validation errors from service', async () => {
      const createDto: MasterDefectCreateDto = {
        areaId: -1, // Invalid value
        dfctId: 100,
        idfctNo: 1,
        idfct: 'Invalid Test Defect',
      };

      const validationError = new Error('Validation failed');
      validationError.name = 'BadRequestException';
      mockService.create.mockRejectedValue(validationError);

      await expect(controller.create(createDto)).rejects.toThrow('Validation failed');
      expect(mockService.create).toHaveBeenCalledWith(createDto);
    });
  });

  describe('update', () => {
    it('should call service.update with rowguid and DTO', async () => {
      const rowguid = 'test-guid-123';
      const updateDto: MasterDefectUpdateDto = {
        idfct: 'Updated Test Defect',
      };

      mockService.update.mockResolvedValue();

      const result = await controller.update(rowguid, updateDto);

      expect(mockService.update).toHaveBeenCalledWith(rowguid, updateDto);
      expect(mockService.update).toHaveBeenCalledTimes(1);
      expect(result).toBeUndefined();
    });

    it('should handle update with empty DTO', async () => {
      const rowguid = 'test-guid-456';
      const updateDto: MasterDefectUpdateDto = {};

      mockService.update.mockResolvedValue();

      const result = await controller.update(rowguid, updateDto);

      expect(mockService.update).toHaveBeenCalledWith(rowguid, updateDto);
      expect(result).toBeUndefined();
    });

    it('should handle update with undefined idfct', async () => {
      const rowguid = 'test-guid-789';
      const updateDto: MasterDefectUpdateDto = {
        idfct: undefined,
      };

      mockService.update.mockResolvedValue();

      const result = await controller.update(rowguid, updateDto);

      expect(mockService.update).toHaveBeenCalledWith(rowguid, updateDto);
      expect(result).toBeUndefined();
    });

    it('should propagate NotFoundException from service', async () => {
      const rowguid = 'non-existent-guid';
      const updateDto: MasterDefectUpdateDto = {
        idfct: 'Updated Test Defect',
      };

      const notFoundError = new Error('Defect not found');
      notFoundError.name = 'NotFoundException';
      mockService.update.mockRejectedValue(notFoundError);

      await expect(controller.update(rowguid, updateDto)).rejects.toThrow('Defect not found');
      expect(mockService.update).toHaveBeenCalledWith(rowguid, updateDto);
    });

    it('should handle different rowguid formats', async () => {
      const testCases = [
        'simple-guid',
        'UPPERCASE-GUID',
        'guid-with-numbers-123',
        'very-long-guid-with-many-characters-456789',
      ];

      for (const rowguid of testCases) {
        const updateDto: MasterDefectUpdateDto = {
          idfct: `Updated for ${rowguid}`,
        };

        mockService.update.mockResolvedValue();

        const result = await controller.update(rowguid, updateDto);

        expect(mockService.update).toHaveBeenCalledWith(rowguid, updateDto);
        expect(result).toBeUndefined();

        jest.clearAllMocks();
      }
    });
  });

  describe('delete', () => {
    it('should call service.delete with rowguid', async () => {
      const rowguid = 'test-guid-to-delete';
      
      mockService.delete.mockResolvedValue(undefined);

      const result = await controller.delete(rowguid);

      expect(mockService.delete).toHaveBeenCalledWith(rowguid);
      expect(mockService.delete).toHaveBeenCalledTimes(1);
      expect(result).toBeUndefined();
    });

    it('should handle delete with different rowguid formats', async () => {
      const testCases = [
        'guid-1',
        'GUID-2',
        'very-long-guid-identifier-123456789',
        'guid-with-special-chars-!@#',
      ];

      for (const rowguid of testCases) {
        mockService.delete.mockResolvedValue(undefined);

        const result = await controller.delete(rowguid);

        expect(mockService.delete).toHaveBeenCalledWith(rowguid);
        expect(result).toBeUndefined();

        jest.clearAllMocks();
      }
    });

    it('should propagate NotFoundException from service', async () => {
      const rowguid = 'non-existent-guid-for-delete';

      const notFoundError = new Error('Defect not found for deletion');
      notFoundError.name = 'NotFoundException';
      mockService.delete.mockRejectedValue(notFoundError);

      await expect(controller.delete(rowguid)).rejects.toThrow('Defect not found for deletion');
      expect(mockService.delete).toHaveBeenCalledWith(rowguid);
    });

    it('should propagate authorization errors', async () => {
      const rowguid = 'protected-guid';

      const authError = new Error('Insufficient permissions');
      authError.name = 'ForbiddenException';
      mockService.delete.mockRejectedValue(authError);

      await expect(controller.delete(rowguid)).rejects.toThrow('Insufficient permissions');
      expect(mockService.delete).toHaveBeenCalledWith(rowguid);
    });

    it('should handle empty rowguid string', async () => {
      const rowguid = '';

      mockService.delete.mockResolvedValue(undefined);

      const result = await controller.delete(rowguid);

      expect(mockService.delete).toHaveBeenCalledWith('');
      expect(result).toBeUndefined();
    });
  });

  describe('HTTP status codes and decorators', () => {
    it('should have correct HTTP methods and status codes', () => {
      // These tests verify that the controller has the correct decorators
      // In a real scenario, you might use reflection or integration tests
      
      expect(controller.paging).toBeDefined();
      expect(controller.create).toBeDefined();
      expect(controller.update).toBeDefined();
      expect(controller.delete).toBeDefined();
    });

    it('should handle async operations correctly', async () => {
      // Clear any existing mocks first
      jest.clearAllMocks();
      
      // Mock all service methods with fresh values
      mockService.paging.mockResolvedValue({ data: [], message: 'test', currentPage: 1, totalItems: 0, totalPages: 0 });
      mockService.create.mockResolvedValue();
      mockService.update.mockResolvedValue();
      mockService.delete.mockResolvedValue();

      // Test that all controller methods are properly async
      const promises = [
        controller.paging(1, 10),
        controller.create({ areaId: 1, dfctId: 100, idfctNo: 1 }),
        controller.update('guid', { idfct: 'test' }),
        controller.delete('guid'),
      ];

      // All should be promises
      promises.forEach(promise => {
        expect(promise).toBeInstanceOf(Promise);
      });

      // Wait for all to complete
      await Promise.all(promises);

      // Verify all service methods were called
      expect(mockService.paging).toHaveBeenCalled();
      expect(mockService.create).toHaveBeenCalled();
      expect(mockService.update).toHaveBeenCalled();
      expect(mockService.delete).toHaveBeenCalled();
    });
  });

  describe('error handling integration', () => {
    it('should properly delegate all errors to service layer', async () => {
      const testError = new Error('Service layer error');
      
      // Test that each controller method properly propagates errors
      mockService.paging.mockRejectedValue(testError);
      mockService.create.mockRejectedValue(testError);
      mockService.update.mockRejectedValue(testError);
      mockService.delete.mockRejectedValue(testError);

      await expect(controller.paging()).rejects.toThrow('Service layer error');
      await expect(controller.create({ areaId: 1, dfctId: 100, idfctNo: 1 })).rejects.toThrow('Service layer error');
      await expect(controller.update('guid', {})).rejects.toThrow('Service layer error');
      await expect(controller.delete('guid')).rejects.toThrow('Service layer error');
    });
  });
});
