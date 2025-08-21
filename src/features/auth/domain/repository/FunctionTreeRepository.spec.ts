import { Test, TestingModule } from '@nestjs/testing';
import { FunctionTreeRepository } from './FunctionTreeRepository';
import { FunctionTreeDatasource } from '../../data/datasource/FunctionTreeDatasource';
import { MenuEntity, MenuItemEntity } from '../entity/MenuEntity';

describe('FunctionTreeRepository', () => {
    let repository: FunctionTreeRepository;
    let datasource: jest.Mocked<FunctionTreeDatasource>;

    const mockDatasource = {
        getFunctionTreeOptimized: jest.fn(),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                FunctionTreeRepository,
                { provide: FunctionTreeDatasource, useValue: mockDatasource },
            ],
        }).compile();

        repository = module.get<FunctionTreeRepository>(FunctionTreeRepository);
        datasource = module.get(FunctionTreeDatasource);
    });

    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('getFunctionTreeOptimized', () => {
        const mockMenuItems: MenuItemEntity[] = [
            {
                function_id: 'item1',
                function_nm: 'Menu Item 1',
                function_slug: 'menu-item-1'
            },
            {
                function_id: 'item2',
                function_nm: 'Menu Item 2',
                function_slug: 'menu-item-2'
            }
        ];

        const mockMenuTree: MenuEntity[] = [
            {
                function_id: 'menu1',
                function_nm: 'Main Menu',
                function_slug: 'main-menu',
                children: mockMenuItems
            }
        ];

        describe('Kasus Test Positif', () => {
            it('harus berhasil mengambil function tree yang dioptimasi', async () => {
                // Arrange
                datasource.getFunctionTreeOptimized.mockResolvedValue(mockMenuTree);

                // Act
                const result = await repository.getFunctionTreeOptimized();

                // Assert
                expect(result).toEqual(mockMenuTree);
                expect(datasource.getFunctionTreeOptimized).toHaveBeenCalledTimes(1);
                expect(result).toHaveLength(1);
                expect(result[0].function_id).toBe('menu1');
                expect(result[0].children).toHaveLength(2);
            });

            it('harus mengembalikan array kosong jika tidak ada data', async () => {
                // Arrange
                datasource.getFunctionTreeOptimized.mockResolvedValue([]);

                // Act
                const result = await repository.getFunctionTreeOptimized();

                // Assert
                expect(result).toEqual([]);
                expect(datasource.getFunctionTreeOptimized).toHaveBeenCalledTimes(1);
                expect(result).toHaveLength(0);
            });
        });

        describe('Kasus Test Negatif', () => {
            it('harus melempar error jika datasource gagal', async () => {
                // Arrange
                const errorMessage = 'Database connection failed';
                datasource.getFunctionTreeOptimized.mockRejectedValue(new Error(errorMessage));

                // Act & Assert
                await expect(repository.getFunctionTreeOptimized()).rejects.toThrow(errorMessage);
                expect(datasource.getFunctionTreeOptimized).toHaveBeenCalledTimes(1);
            });

            it('harus melempar error jika datasource mengembalikan null', async () => {
                // Arrange
                datasource.getFunctionTreeOptimized.mockRejectedValue(new Error('Null result'));

                // Act & Assert
                await expect(repository.getFunctionTreeOptimized()).rejects.toThrow('Null result');
                expect(datasource.getFunctionTreeOptimized).toHaveBeenCalledTimes(1);
            });
        });
    });
});