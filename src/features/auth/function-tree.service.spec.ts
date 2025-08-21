import { Test, TestingModule } from '@nestjs/testing';
import { InternalServerErrorException } from '@nestjs/common';
import { FunctionTreeService } from './function-tree.service';
import { GetFunctionTreeUsecase } from './domain/usecase/GetFunctionTreeUsecase';
import { MenuEntity } from './domain/entity/MenuEntity';

describe('FunctionTreeService', () => {
  let service: FunctionTreeService;
  let getFunctionTreeUsecase: jest.Mocked<GetFunctionTreeUsecase>;

  beforeEach(async () => {
    const mockGetFunctionTreeUsecase = {
      execute: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FunctionTreeService,
        {
          provide: GetFunctionTreeUsecase,
          useValue: mockGetFunctionTreeUsecase,
        },
      ],
    }).compile();

    service = module.get<FunctionTreeService>(FunctionTreeService);
    getFunctionTreeUsecase = module.get(GetFunctionTreeUsecase);
  });

  it('harus terdefinisi', () => {
    expect(service).toBeDefined();
  });

  describe('getFunctionTree', () => {
    it('harus mengembalikan function tree dengan sukses', async () => {
      // Arrange
      const mockFunctionTree: MenuEntity[] = [
        {
          function_id: '1',
          function_nm: 'Dashboard',
          function_slug: '/dashboard',
          children: [
            {
              function_id: '2',
              function_nm: 'Analytics',
              function_slug: '/dashboard/analytics',
            },
          ],
        },
      ];
      getFunctionTreeUsecase.execute.mockResolvedValue(mockFunctionTree);

      // Act
      const result = await service.getFunctionTree();

      // Assert
      expect(result).toEqual(mockFunctionTree);
      expect(getFunctionTreeUsecase.execute).toHaveBeenCalledTimes(1);
    });

    it('harus mengembalikan array kosong ketika tidak ada function tree ditemukan', async () => {
      // Arrange
      getFunctionTreeUsecase.execute.mockResolvedValue([]);

      // Act
      const result = await service.getFunctionTree();

      // Assert
      expect(result).toEqual([]);
      expect(getFunctionTreeUsecase.execute).toHaveBeenCalledTimes(1);
    });

    it('harus throw InternalServerErrorException ketika usecase throw error', async () => {
      // Arrange
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      const error = new Error('Database connection failed');
      getFunctionTreeUsecase.execute.mockRejectedValue(error);

      // Act & Assert
      await expect(service.getFunctionTree()).rejects.toThrow(
        InternalServerErrorException,
      );
      expect(getFunctionTreeUsecase.execute).toHaveBeenCalledTimes(1);
      expect(consoleSpy).toHaveBeenCalledWith('FunctionTreeService.getFunctionTree error:', error);
      
      // Cleanup
      consoleSpy.mockRestore();
    });
  });
});