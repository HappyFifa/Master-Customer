import { Test, TestingModule } from '@nestjs/testing';
import { 
  ConflictException, 
  InternalServerErrorException, 
  NotFoundException 
} from '@nestjs/common';
import { MasterDefectDatasource } from './MasterDefectDatasource';
import { PrismaService } from '../../../../core/services/prisma.service';
import { MasterDefectEntity } from '../../domain/entity/MasterDefectEntity';
import { MasterDefectFindDto } from '../../presentation/dto/MasterDefectFindDto';

// Mock UUID
jest.mock('uuid', () => ({
  v4: jest.fn(() => 'mock-uuid-123'),
}));

describe('MasterDefectDatasource', () => {
  let datasource: MasterDefectDatasource;
  let prismaService: PrismaService;

  const mockPrismaService = {
    masterDefect: {
      findMany: jest.fn(),
      count: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    $transaction: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MasterDefectDatasource,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    datasource = module.get<MasterDefectDatasource>(MasterDefectDatasource);
    prismaService = module.get<PrismaService>(PrismaService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('findAll', () => {
    it('should return paginated master defects successfully', async () => {
      const mockRows = [
        {
          AREA_ID: 1,
          DFCT_ID: 1,
          IDFCTNO: 1,
          IDFCT: 'Test Defect 1',
          rowguid: 'guid-1',
        },
        {
          AREA_ID: 1,
          DFCT_ID: 2,
          IDFCTNO: 2,
          IDFCT: 'Test Defect 2',
          rowguid: 'guid-2',
        },
      ];
      const mockTotalItems = 2;

      mockPrismaService.$transaction.mockResolvedValue([mockRows, mockTotalItems]);

      const result = await datasource.findAll(1, 10);

      expect(result).toEqual({
        data: [
          new MasterDefectEntity(1, 1, 1, 'Test Defect 1', 'guid-1'),
          new MasterDefectEntity(1, 2, 2, 'Test Defect 2', 'guid-2'),
        ],
        message: 'Found 2 defect(s)',
        currentPage: 1,
        totalItems: 2,
        totalPages: 1,
      });

      expect(mockPrismaService.$transaction).toHaveBeenCalledWith([
        expect.any(Object), // findMany query
        expect.any(Object), // count query
      ]);
    });

    it('should handle null IDFCT values correctly', async () => {
      const mockRows = [
        {
          AREA_ID: 1,
          DFCT_ID: 1,
          IDFCTNO: null,
          IDFCT: null,
          rowguid: 'guid-1',
        },
      ];
      const mockTotalItems = 1;

      mockPrismaService.$transaction.mockResolvedValue([mockRows, mockTotalItems]);

      const result = await datasource.findAll(1, 10);

      expect(result.data[0]).toEqual(
        new MasterDefectEntity(1, 1, 0, undefined, 'guid-1')
      );
    });

    it('should throw InternalServerErrorException on database error', async () => {
      mockPrismaService.$transaction.mockRejectedValue(new Error('Database error'));

      await expect(datasource.findAll(1, 10)).rejects.toThrow(
        InternalServerErrorException
      );
    });

    it('should calculate pagination correctly', async () => {
      const mockRows = [];
      const mockTotalItems = 25;

      mockPrismaService.$transaction.mockResolvedValue([mockRows, mockTotalItems]);

      const result = await datasource.findAll(2, 10);

      expect(result.totalPages).toBe(3);
      expect(result.currentPage).toBe(2);
      expect(result.totalItems).toBe(25);
    });
  });

  describe('findById', () => {
    it('should return a master defect entity when found', async () => {
      const mockFindDto: MasterDefectFindDto = {
        areaId: 1,
        dfctId: 1,
        idfctNo: 1,
      };

      const mockResult = {
        AREA_ID: 1,
        DFCT_ID: 1,
        IDFCTNO: 1,
        IDFCT: 'Test Defect',
        rowguid: 'guid-1',
      };

      mockPrismaService.masterDefect.findUnique.mockResolvedValue(mockResult);

      const result = await datasource.findById(mockFindDto);

      expect(result).toEqual(
        new MasterDefectEntity(1, 1, 1, 'Test Defect', 'guid-1')
      );

      expect(mockPrismaService.masterDefect.findUnique).toHaveBeenCalledWith({
        where: {
          AREA_ID_DFCT_ID_IDFCTNO: {
            AREA_ID: 1,
            DFCT_ID: 1,
            IDFCTNO: 1,
          },
        },
      });
    });

    it('should handle undefined idfctNo with default value', async () => {
      const mockFindDto: MasterDefectFindDto = {
        areaId: 1,
        dfctId: 1,
      };

      const mockResult = {
        AREA_ID: 1,
        DFCT_ID: 1,
        IDFCTNO: 0,
        IDFCT: 'Test Defect',
        rowguid: 'guid-1',
      };

      mockPrismaService.masterDefect.findUnique.mockResolvedValue(mockResult);

      const result = await datasource.findById(mockFindDto);

      expect(mockPrismaService.masterDefect.findUnique).toHaveBeenCalledWith({
        where: {
          AREA_ID_DFCT_ID_IDFCTNO: {
            AREA_ID: 1,
            DFCT_ID: 1,
            IDFCTNO: 0,
          },
        },
      });
    });

    it('should throw NotFoundException when defect not found', async () => {
      const mockFindDto: MasterDefectFindDto = {
        areaId: 1,
        dfctId: 999,
        idfctNo: 1,
      };

      mockPrismaService.masterDefect.findUnique.mockResolvedValue(null);

      await expect(datasource.findById(mockFindDto)).rejects.toThrow(
        NotFoundException
      );
    });

    it('should throw InternalServerErrorException on database error', async () => {
      const mockFindDto: MasterDefectFindDto = {
        areaId: 1,
        dfctId: 1,
        idfctNo: 1,
      };

      mockPrismaService.masterDefect.findUnique.mockRejectedValue(
        new Error('Database error')
      );

      await expect(datasource.findById(mockFindDto)).rejects.toThrow(
        InternalServerErrorException
      );
    });
  });

  describe('create', () => {
    it('should create a new master defect successfully', async () => {
      const mockEntity = new MasterDefectEntity(1, 1, 1, 'Test Defect');

      mockPrismaService.masterDefect.findUnique.mockResolvedValue(null);
      mockPrismaService.masterDefect.create.mockResolvedValue({});

      await datasource.create(mockEntity);

      expect(mockPrismaService.masterDefect.findUnique).toHaveBeenCalledWith({
        where: {
          AREA_ID_DFCT_ID_IDFCTNO: {
            AREA_ID: 1,
            DFCT_ID: 1,
            IDFCTNO: 1,
          },
        },
      });

      expect(mockPrismaService.masterDefect.create).toHaveBeenCalledWith({
        data: {
          AREA_ID: 1,
          DFCT_ID: 1,
          IDFCTNO: 1,
          IDFCT: 'Test Defect',
          rowguid: 'mock-uuid-123',
        },
      });
    });

    it('should handle undefined idfct with null value', async () => {
      const mockEntity = new MasterDefectEntity(1, 1, 1);

      mockPrismaService.masterDefect.findUnique.mockResolvedValue(null);
      mockPrismaService.masterDefect.create.mockResolvedValue({});

      await datasource.create(mockEntity);

      expect(mockPrismaService.masterDefect.create).toHaveBeenCalledWith({
        data: {
          AREA_ID: 1,
          DFCT_ID: 1,
          IDFCTNO: 1,
          IDFCT: null,
          rowguid: 'mock-uuid-123',
        },
      });
    });

    it('should throw ConflictException when defect already exists', async () => {
      const mockEntity = new MasterDefectEntity(1, 1, 1, 'Test Defect');

      mockPrismaService.masterDefect.findUnique.mockResolvedValue({
        AREA_ID: 1,
        DFCT_ID: 1,
        IDFCTNO: 1,
      });

      await expect(datasource.create(mockEntity)).rejects.toThrow(
        ConflictException
      );
    });

    it('should throw InternalServerErrorException on database error', async () => {
      const mockEntity = new MasterDefectEntity(1, 1, 1, 'Test Defect');

      mockPrismaService.masterDefect.findUnique.mockRejectedValue(
        new Error('Database error')
      );

      await expect(datasource.create(mockEntity)).rejects.toThrow(
        InternalServerErrorException
      );
    });
  });

  describe('update', () => {
    it('should update a master defect successfully', async () => {
      const mockRowguid = 'test-guid';
      const mockUpdate = { idfct: 'Updated Defect' };

      mockPrismaService.masterDefect.findUnique.mockResolvedValue({
        rowguid: mockRowguid,
      });
      mockPrismaService.masterDefect.update.mockResolvedValue({});

      await datasource.update(mockRowguid, mockUpdate);

      expect(mockPrismaService.masterDefect.findUnique).toHaveBeenCalledWith({
        where: { rowguid: mockRowguid },
      });

      expect(mockPrismaService.masterDefect.update).toHaveBeenCalledWith({
        where: { rowguid: mockRowguid },
        data: {
          IDFCT: 'Updated Defect',
        },
      });
    });

    it('should handle undefined idfct with null value', async () => {
      const mockRowguid = 'test-guid';
      const mockUpdate = {};

      mockPrismaService.masterDefect.findUnique.mockResolvedValue({
        rowguid: mockRowguid,
      });
      mockPrismaService.masterDefect.update.mockResolvedValue({});

      await datasource.update(mockRowguid, mockUpdate);

      expect(mockPrismaService.masterDefect.update).toHaveBeenCalledWith({
        where: { rowguid: mockRowguid },
        data: {
          IDFCT: null,
        },
      });
    });

    it('should throw NotFoundException when defect not found', async () => {
      const mockRowguid = 'non-existent-guid';
      const mockUpdate = { idfct: 'Updated Defect' };

      mockPrismaService.masterDefect.findUnique.mockResolvedValue(null);

      await expect(datasource.update(mockRowguid, mockUpdate)).rejects.toThrow(
        NotFoundException
      );
    });

    it('should throw InternalServerErrorException on database error', async () => {
      const mockRowguid = 'test-guid';
      const mockUpdate = { idfct: 'Updated Defect' };

      mockPrismaService.masterDefect.findUnique.mockRejectedValue(
        new Error('Database error')
      );

      await expect(datasource.update(mockRowguid, mockUpdate)).rejects.toThrow(
        InternalServerErrorException
      );
    });
  });

  describe('delete', () => {
    it('should delete a master defect successfully', async () => {
      const mockRowguid = 'test-guid';

      mockPrismaService.masterDefect.findUnique.mockResolvedValue({
        rowguid: mockRowguid,
      });
      mockPrismaService.masterDefect.delete.mockResolvedValue({});

      await datasource.delete(mockRowguid);

      expect(mockPrismaService.masterDefect.findUnique).toHaveBeenCalledWith({
        where: { rowguid: mockRowguid },
      });

      expect(mockPrismaService.masterDefect.delete).toHaveBeenCalledWith({
        where: { rowguid: mockRowguid },
      });
    });

    it('should throw NotFoundException when defect not found', async () => {
      const mockRowguid = 'non-existent-guid';

      mockPrismaService.masterDefect.findUnique.mockResolvedValue(null);

      await expect(datasource.delete(mockRowguid)).rejects.toThrow(
        NotFoundException
      );
    });

    it('should throw InternalServerErrorException on database error', async () => {
      const mockRowguid = 'test-guid';

      mockPrismaService.masterDefect.findUnique.mockRejectedValue(
        new Error('Database error')
      );

      await expect(datasource.delete(mockRowguid)).rejects.toThrow(
        InternalServerErrorException
      );
    });
  });
});
