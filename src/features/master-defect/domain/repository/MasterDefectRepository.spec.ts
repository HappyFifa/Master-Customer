import { Test, TestingModule } from '@nestjs/testing';
import { MasterDefectRepository } from './MasterDefectRepository';
import { MasterDefectDatasource } from '../../data/datasource/MasterDefectDatasource';
import { MasterDefectEntity } from '../entity/MasterDefectEntity';
import { MasterDefectFindDto } from '../../presentation/dto/MasterDefectFindDto';
import { PagingDataResponse } from '../../../../core/domain/DataTransferObject';

describe('MasterDefectRepository', () => {
  let repository: MasterDefectRepository;
  let mockDatasource: jest.Mocked<MasterDefectDatasource>;

  const mockMasterDefectDatasource = {
    findAll: jest.fn(),
    findById: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MasterDefectRepository,
        {
          provide: MasterDefectDatasource,
          useValue: mockMasterDefectDatasource,
        },
      ],
    }).compile();

    repository = module.get<MasterDefectRepository>(MasterDefectRepository);
    mockDatasource = module.get<MasterDefectDatasource>(MasterDefectDatasource) as jest.Mocked<MasterDefectDatasource>;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('findAll', () => {
    it('should call datasource.findAll with default parameters', async () => {
      const mockResponse: PagingDataResponse<MasterDefectEntity> = {
        data: [
          new MasterDefectEntity(1, 1, 1, 'Test Defect 1', 'guid-1'),
          new MasterDefectEntity(1, 2, 2, 'Test Defect 2', 'guid-2'),
        ],
        message: 'Found 2 defect(s)',
        currentPage: 1,
        totalItems: 2,
        totalPages: 1,
      };

      mockDatasource.findAll.mockResolvedValue(mockResponse);

      const result = await repository.findAll();

      expect(mockDatasource.findAll).toHaveBeenCalledWith(1, 10);
      expect(result).toEqual(mockResponse);
    });

    it('should call datasource.findAll with custom parameters', async () => {
      const mockResponse: PagingDataResponse<MasterDefectEntity> = {
        data: [
          new MasterDefectEntity(1, 3, 3, 'Test Defect 3', 'guid-3'),
        ],
        message: 'Found 1 defect(s)',
        currentPage: 2,
        totalItems: 1,
        totalPages: 1,
      };

      mockDatasource.findAll.mockResolvedValue(mockResponse);

      const result = await repository.findAll(2, 5);

      expect(mockDatasource.findAll).toHaveBeenCalledWith(2, 5);
      expect(result).toEqual(mockResponse);
    });

    it('should handle edge cases for pagination parameters', async () => {
      const mockResponse: PagingDataResponse<MasterDefectEntity> = {
        data: [],
        message: 'Found 0 defect(s)',
        currentPage: 0,
        totalItems: 0,
        totalPages: 0,
      };

      mockDatasource.findAll.mockResolvedValue(mockResponse);

      const result = await repository.findAll(0, 0);

      expect(mockDatasource.findAll).toHaveBeenCalledWith(0, 0);
      expect(result).toEqual(mockResponse);
    });

    it('should propagate errors from datasource', async () => {
      const error = new Error('Database connection failed');
      mockDatasource.findAll.mockRejectedValue(error);

      await expect(repository.findAll(1, 10)).rejects.toThrow('Database connection failed');
      expect(mockDatasource.findAll).toHaveBeenCalledWith(1, 10);
    });
  });

  describe('findById', () => {
    it('should call datasource.findById with correct parameters', async () => {
      const mockFindDto: MasterDefectFindDto = {
        areaId: 1,
        dfctId: 100,
        idfctNo: 5,
      };

      const mockEntity = new MasterDefectEntity(1, 100, 5, 'Test Defect', 'guid-123');
      mockDatasource.findById.mockResolvedValue(mockEntity);

      const result = await repository.findById(mockFindDto);

      expect(mockDatasource.findById).toHaveBeenCalledWith(mockFindDto);
      expect(result).toEqual(mockEntity);
    });

    it('should handle findById with minimal required fields', async () => {
      const mockFindDto: MasterDefectFindDto = {
        areaId: 1,
        dfctId: 100,
      };

      const mockEntity = new MasterDefectEntity(1, 100, 0, undefined, 'guid-123');
      mockDatasource.findById.mockResolvedValue(mockEntity);

      const result = await repository.findById(mockFindDto);

      expect(mockDatasource.findById).toHaveBeenCalledWith(mockFindDto);
      expect(result).toEqual(mockEntity);
    });

    it('should propagate errors from datasource', async () => {
      const mockFindDto: MasterDefectFindDto = {
        areaId: 1,
        dfctId: 999,
        idfctNo: 1,
      };

      const error = new Error('Defect not found');
      mockDatasource.findById.mockRejectedValue(error);

      await expect(repository.findById(mockFindDto)).rejects.toThrow('Defect not found');
      expect(mockDatasource.findById).toHaveBeenCalledWith(mockFindDto);
    });
  });

  describe('create', () => {
    it('should call datasource.create with entity data', async () => {
      const mockEntity = new MasterDefectEntity(1, 100, 5, 'New Defect');
      mockDatasource.create.mockResolvedValue();

      await repository.create(mockEntity);

      expect(mockDatasource.create).toHaveBeenCalledWith(mockEntity);
    });

    it('should handle create with minimal entity data', async () => {
      const mockEntity = new MasterDefectEntity(1, 100, 5);
      mockDatasource.create.mockResolvedValue();

      await repository.create(mockEntity);

      expect(mockDatasource.create).toHaveBeenCalledWith(mockEntity);
    });

    it('should handle create with all entity fields', async () => {
      const mockEntity = new MasterDefectEntity(1, 100, 5, 'Complete Defect', 'guid-123');
      mockDatasource.create.mockResolvedValue();

      await repository.create(mockEntity);

      expect(mockDatasource.create).toHaveBeenCalledWith(mockEntity);
    });

    it('should propagate errors from datasource', async () => {
      const mockEntity = new MasterDefectEntity(1, 100, 5, 'New Defect');
      const error = new Error('Duplicate key error');
      mockDatasource.create.mockRejectedValue(error);

      await expect(repository.create(mockEntity)).rejects.toThrow('Duplicate key error');
      expect(mockDatasource.create).toHaveBeenCalledWith(mockEntity);
    });
  });

  describe('update', () => {
    it('should call datasource.update with rowguid and partial entity data', async () => {
      const rowguid = 'test-guid-123';
      const updateData: Partial<MasterDefectEntity> = {
        idfct: 'Updated Defect Description',
      };

      mockDatasource.update.mockResolvedValue();

      await repository.update(rowguid, updateData);

      expect(mockDatasource.update).toHaveBeenCalledWith(rowguid, updateData);
    });

    it('should handle update with multiple fields', async () => {
      const rowguid = 'test-guid-123';
      const updateData: Partial<MasterDefectEntity> = {
        idfct: 'Updated Defect Description',
        areaId: 2,
        dfctId: 200,
      };

      mockDatasource.update.mockResolvedValue();

      await repository.update(rowguid, updateData);

      expect(mockDatasource.update).toHaveBeenCalledWith(rowguid, updateData);
    });

    it('should handle update with empty data object', async () => {
      const rowguid = 'test-guid-123';
      const updateData: Partial<MasterDefectEntity> = {};

      mockDatasource.update.mockResolvedValue();

      await repository.update(rowguid, updateData);

      expect(mockDatasource.update).toHaveBeenCalledWith(rowguid, updateData);
    });

    it('should handle update with undefined values', async () => {
      const rowguid = 'test-guid-123';
      const updateData: Partial<MasterDefectEntity> = {
        idfct: undefined,
      };

      mockDatasource.update.mockResolvedValue();

      await repository.update(rowguid, updateData);

      expect(mockDatasource.update).toHaveBeenCalledWith(rowguid, updateData);
    });

    it('should propagate errors from datasource', async () => {
      const rowguid = 'non-existent-guid';
      const updateData: Partial<MasterDefectEntity> = {
        idfct: 'Updated Defect Description',
      };

      const error = new Error('Record not found');
      mockDatasource.update.mockRejectedValue(error);

      await expect(repository.update(rowguid, updateData)).rejects.toThrow('Record not found');
      expect(mockDatasource.update).toHaveBeenCalledWith(rowguid, updateData);
    });
  });

  describe('delete', () => {
    it('should call datasource.delete with rowguid', async () => {
      const rowguid = 'test-guid-123';
      mockDatasource.delete.mockResolvedValue();

      await repository.delete(rowguid);

      expect(mockDatasource.delete).toHaveBeenCalledWith(rowguid);
    });

    it('should handle delete with different rowguid formats', async () => {
      const testCases = [
        'simple-guid',
        'guid-with-numbers-123',
        'UPPERCASE-GUID',
        'mixed-Case-GUID-456',
        'guid-with-special-chars-!@#',
      ];

      for (const rowguid of testCases) {
        mockDatasource.delete.mockResolvedValue();

        await repository.delete(rowguid);

        expect(mockDatasource.delete).toHaveBeenCalledWith(rowguid);
        jest.clearAllMocks();
      }
    });

    it('should propagate errors from datasource', async () => {
      const rowguid = 'non-existent-guid';
      const error = new Error('Record not found');
      mockDatasource.delete.mockRejectedValue(error);

      await expect(repository.delete(rowguid)).rejects.toThrow('Record not found');
      expect(mockDatasource.delete).toHaveBeenCalledWith(rowguid);
    });
  });

  describe('integration behavior', () => {
    it('should properly delegate all calls to datasource', async () => {
      // Test that repository acts as a proper delegation layer
      const mockEntity = new MasterDefectEntity(1, 100, 5, 'Test');
      const mockFindDto: MasterDefectFindDto = { areaId: 1, dfctId: 100 };
      const mockPagingResponse: PagingDataResponse<MasterDefectEntity> = {
        data: [mockEntity],
        message: 'Found 1 defect(s)',
        currentPage: 1,
        totalItems: 1,
        totalPages: 1,
      };

      // Setup mocks
      mockDatasource.findAll.mockResolvedValue(mockPagingResponse);
      mockDatasource.findById.mockResolvedValue(mockEntity);
      mockDatasource.create.mockResolvedValue();
      mockDatasource.update.mockResolvedValue();
      mockDatasource.delete.mockResolvedValue();

      // Execute all repository methods
      await repository.findAll(1, 10);
      await repository.findById(mockFindDto);
      await repository.create(mockEntity);
      await repository.update('guid-123', { idfct: 'Updated' });
      await repository.delete('guid-123');

      // Verify all datasource methods were called
      expect(mockDatasource.findAll).toHaveBeenCalledTimes(1);
      expect(mockDatasource.findById).toHaveBeenCalledTimes(1);
      expect(mockDatasource.create).toHaveBeenCalledTimes(1);
      expect(mockDatasource.update).toHaveBeenCalledTimes(1);
      expect(mockDatasource.delete).toHaveBeenCalledTimes(1);
    });

    it('should maintain method signatures correctly', () => {
      // This test ensures the repository implements the interface correctly
      expect(repository.findAll).toBeDefined();
      expect(repository.findById).toBeDefined();
      expect(repository.create).toBeDefined();
      expect(repository.update).toBeDefined();
      expect(repository.delete).toBeDefined();

      // Verify methods are functions
      expect(typeof repository.findAll).toBe('function');
      expect(typeof repository.findById).toBe('function');
      expect(typeof repository.create).toBe('function');
      expect(typeof repository.update).toBe('function');
      expect(typeof repository.delete).toBe('function');
    });
  });
});
