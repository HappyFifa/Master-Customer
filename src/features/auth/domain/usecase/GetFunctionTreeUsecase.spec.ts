import { Test, TestingModule } from '@nestjs/testing';
import { GetFunctionTreeUsecase } from './GetFunctionTreeUsecase';
import { IFunctionTreeRepository } from '../repository/IFunctionTreeRepository';
import { MenuEntity, MenuItemEntity } from '../entity/MenuEntity';

describe('GetFunctionTreeUsecase', () => {
    let useCase: GetFunctionTreeUsecase;
    let functionTreeRepository: jest.Mocked<IFunctionTreeRepository>;

    const mockFunctionTreeRepository = {
        getFunctionTreeOptimized: jest.fn(),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                GetFunctionTreeUsecase,
                { provide: 'IFunctionTreeRepository', useValue: mockFunctionTreeRepository },
            ],
        }).compile();

        useCase = module.get<GetFunctionTreeUsecase>(GetFunctionTreeUsecase);
        functionTreeRepository = module.get('IFunctionTreeRepository');
    });

    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('execute', () => {
        const mockMenuItems: MenuItemEntity[] = [
            {
                function_id: 'item1',
                function_nm: 'Dashboard',
                function_slug: 'dashboard'
            },
            {
                function_id: 'item2',
                function_nm: 'Reports',
                function_slug: 'reports'
            }
        ];

        const mockMenuTree: MenuEntity[] = [
            {
                function_id: 'menu1',
                function_nm: 'Main Navigation',
                function_slug: 'main-nav',
                children: mockMenuItems
            },
            {
                function_id: 'menu2',
                function_nm: 'Admin Panel',
                function_slug: 'admin-panel',
                children: []
            }
        ];

        describe('Kasus Test Positif', () => {
            it('harus berhasil mengambil function tree', async () => {
                // Arrange
                functionTreeRepository.getFunctionTreeOptimized.mockResolvedValue(mockMenuTree);
                const consoleSpy = jest.spyOn(console, 'info').mockImplementation();

                // Act
                const result = await useCase.execute();

                // Assert
                expect(result).toEqual(mockMenuTree);
                expect(functionTreeRepository.getFunctionTreeOptimized).toHaveBeenCalledTimes(1);
                expect(result).toHaveLength(2);
                expect(result[0].function_id).toBe('menu1');
                expect(result[0].children).toHaveLength(2);
                expect(result[1].children).toHaveLength(0);
                expect(consoleSpy).toHaveBeenCalledWith('GetFunctionTreeUsecase.execute', {
                    treeCount: 2
                });

                consoleSpy.mockRestore();
            });

            it('harus berhasil menangani tree kosong', async () => {
                // Arrange
                functionTreeRepository.getFunctionTreeOptimized.mockResolvedValue([]);
                const consoleSpy = jest.spyOn(console, 'info').mockImplementation();

                // Act
                const result = await useCase.execute();

                // Assert
                expect(result).toEqual([]);
                expect(functionTreeRepository.getFunctionTreeOptimized).toHaveBeenCalledTimes(1);
                expect(result).toHaveLength(0);
                expect(consoleSpy).toHaveBeenCalledWith('GetFunctionTreeUsecase.execute', {
                    treeCount: 0
                });

                consoleSpy.mockRestore();
            });

            it('harus berhasil menangani tree dengan satu menu tanpa children', async () => {
                // Arrange
                const singleMenu: MenuEntity[] = [
                    {
                        function_id: 'single1',
                        function_nm: 'Single Menu',
                        function_slug: 'single-menu',
                        children: []
                    }
                ];
                functionTreeRepository.getFunctionTreeOptimized.mockResolvedValue(singleMenu);

                // Act
                const result = await useCase.execute();

                // Assert
                expect(result).toEqual(singleMenu);
                expect(result).toHaveLength(1);
                expect(result[0].children).toHaveLength(0);
            });
        });

        describe('Kasus Test Negatif', () => {
            it('harus melempar error jika repository gagal', async () => {
                // Arrange
                const errorMessage = 'Database connection failed';
                const error = new Error(errorMessage);
                functionTreeRepository.getFunctionTreeOptimized.mockRejectedValue(error);
                const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

                // Act & Assert
                await expect(useCase.execute()).rejects.toThrow(errorMessage);
                expect(functionTreeRepository.getFunctionTreeOptimized).toHaveBeenCalledTimes(1);
                expect(consoleSpy).toHaveBeenCalledWith('GetFunctionTreeUsecase.execute error:', error);

                consoleSpy.mockRestore();
            });

            it('harus melempar error jika terjadi kesalahan internal', async () => {
                // Arrange
                const internalError = new Error('Internal server error');
                functionTreeRepository.getFunctionTreeOptimized.mockRejectedValue(internalError);
                const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

                // Act & Assert
                await expect(useCase.execute()).rejects.toThrow('Internal server error');
                expect(functionTreeRepository.getFunctionTreeOptimized).toHaveBeenCalledTimes(1);
                expect(consoleSpy).toHaveBeenCalledWith('GetFunctionTreeUsecase.execute error:', internalError);

                consoleSpy.mockRestore();
            });
        });
    });
});