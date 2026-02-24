import { Test, TestingModule } from '@nestjs/testing';
import { FunctionTreeDatasource } from '@/features/auth/data/datasource/FunctionTreeDatasource';
import { PrismaService } from '@/core/services/prisma.service';
import { MenuEntity } from '@/features/auth/domain/entity/MenuEntity';

describe('FunctionTreeDatasource', () => {
  let datasource: FunctionTreeDatasource;
  let prismaService: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FunctionTreeDatasource,
        {
          provide: PrismaService,
          useValue: {
            $queryRaw: jest.fn(),
          },
        },
      ],
    }).compile();

    datasource = module.get<FunctionTreeDatasource>(FunctionTreeDatasource);
    prismaService = module.get<PrismaService>(PrismaService);
  });

  it('should be defined', () => {
    expect(datasource).toBeDefined();
  });

  describe('getFunctionTree', () => {
    describe('Kasus Test Positif', () => {
      it('harus mengembalikan struktur tree fungsi ketika berhasil', async () => {
        const mockResult: MenuEntity[] = [
          {
            function_id: '1',
            function_nm: 'Dashboard',
            function_slug: '/dashboard',
            children: [],
          },
          {
            function_id: '2',
            function_nm: 'Settings',
            function_slug: '/settings',
            children: [
              {
                function_id: '3',
                function_nm: 'User Management',
                function_slug: '/settings/users',
              },
            ],
          },
        ];

        (prismaService.$queryRaw as jest.Mock).mockResolvedValue(mockResult);

        const result = await datasource.getFunctionTreeOptimized();
        expect(result).toEqual(mockResult);
        expect(prismaService.$queryRaw).toHaveBeenCalledWith([
          `SELECT * FROM core.rbac_menu()`,
        ]);
      });
    });

    describe('Kasus Test Negatif', () => {
      it('harus melempar error ketika query database gagal', async () => {
        const mockError = new Error('Database connection failed');
        (prismaService.$queryRaw as jest.Mock).mockRejectedValue(mockError);

        await expect(datasource.getFunctionTreeOptimized()).rejects.toThrow(
          'Database connection failed',
        );
        expect(prismaService.$queryRaw).toHaveBeenCalledWith([
          `SELECT * FROM core.rbac_menu()`,
        ]);
      });
    });

    describe('Kasus Test Edge', () => {
      it('harus mengembalikan array kosong jika tidak ada fungsi yang ditemukan', async () => {
        const mockResult: MenuEntity[] = [];
        (prismaService.$queryRaw as jest.Mock).mockResolvedValue(mockResult);

        const result = await datasource.getFunctionTreeOptimized();
        expect(result).toEqual([]);
        expect(prismaService.$queryRaw).toHaveBeenCalledWith([
          `SELECT * FROM core.rbac_menu()`,
        ]);
      });
    });

    // Edge Case: Data Tidak Valid
    it('harus bisa menangani data yang tidak valid jika dikembalikan oleh database', async () => {
      const malformedResult = [
        {
          function_id: '4',
          function_nm: 'Reports',
          // Missing function_slug and children
        },
      ];
      (prismaService.$queryRaw as jest.Mock).mockResolvedValue(malformedResult);

      // Depending on how strict MenuEntity is, this might still pass or throw a runtime error
      // For this test, we assume it will return the malformed data as is, and type checking
      // would ideally catch this at compile time if not for the `as MenuEntity[]` cast.
      const result = await datasource.getFunctionTreeOptimized();
      expect(result).toEqual(malformedResult);
    });

    // Positive Case: Struktur Tree dengan Nested Children yang Dalam
    it('harus mengembalikan struktur tree dengan nested children yang dalam', async () => {
      const mockResult: MenuEntity[] = [
        {
          function_id: '1',
          function_nm: 'Administration',
          function_slug: '/admin',
          children: [
            {
              function_id: '2',
              function_nm: 'User Management',
              function_slug: '/admin/users',
            },
            {
              function_id: '3',
              function_nm: 'User Roles',
              function_slug: '/admin/users/roles',
            },
          ],
        },
      ];

      (prismaService.$queryRaw as jest.Mock).mockResolvedValue(mockResult);

      const result = await datasource.getFunctionTreeOptimized();
      expect(result).toEqual(mockResult);
      expect(result[0].children).toBeDefined();
      expect(result[0].children).toHaveLength(2);
      expect(result[0].children[0].function_id).toBe('2');
      expect(prismaService.$queryRaw).toHaveBeenCalledTimes(1);
    });

    // Positive Case: Multiple Root Level Items
    it('harus mengembalikan multiple root level items dengan benar', async () => {
      const mockResult: MenuEntity[] = [
        {
          function_id: '1',
          function_nm: 'Dashboard',
          function_slug: '/dashboard',
          children: [],
        },
        {
          function_id: '2',
          function_nm: 'Reports',
          function_slug: '/reports',
          children: [],
        },
        {
          function_id: '3',
          function_nm: 'Settings',
          function_slug: '/settings',
          children: [],
        },
      ];

      (prismaService.$queryRaw as jest.Mock).mockResolvedValue(mockResult);

      const result = await datasource.getFunctionTreeOptimized();
      expect(result).toHaveLength(3);
      expect(result).toEqual(mockResult);
      expect(result.every((item) => item.children !== undefined)).toBe(true);
    });

    // Positive Case: Single Item dengan Children
    it('harus mengembalikan single item dengan multiple children', async () => {
      const mockResult: MenuEntity[] = [
        {
          function_id: '1',
          function_nm: 'Main Menu',
          function_slug: '/main',
          children: [
            {
              function_id: '2',
              function_nm: 'Sub Menu 1',
              function_slug: '/main/sub1',
            },
            {
              function_id: '3',
              function_nm: 'Sub Menu 2',
              function_slug: '/main/sub2',
            },
            {
              function_id: '4',
              function_nm: 'Sub Menu 3',
              function_slug: '/main/sub3',
            },
          ],
        },
      ];

      (prismaService.$queryRaw as jest.Mock).mockResolvedValue(mockResult);

      const result = await datasource.getFunctionTreeOptimized();
      expect(result).toHaveLength(1);
      expect(result[0].children).toHaveLength(3);
      expect(
        result[0].children.every(
          (child) => child.function_id && child.function_nm,
        ),
      ).toBe(true);
    });

    // Negative Case: Database Timeout Error
    it('harus melempar error ketika database timeout', async () => {
      const timeoutError = new Error('Connection timeout');
      timeoutError.name = 'TimeoutError';
      (prismaService.$queryRaw as jest.Mock).mockRejectedValue(timeoutError);

      await expect(datasource.getFunctionTreeOptimized()).rejects.toThrow(
        'Connection timeout',
      );
      expect(prismaService.$queryRaw).toHaveBeenCalledWith([
        `SELECT * FROM core.rbac_menu()`,
      ]);
    });

    // Negative Case: SQL Syntax Error
    it('harus melempar error ketika terjadi SQL syntax error', async () => {
      const sqlError = new Error('Syntax error in SQL statement');
      sqlError.name = 'PrismaClientKnownRequestError';
      (prismaService.$queryRaw as jest.Mock).mockRejectedValue(sqlError);

      await expect(datasource.getFunctionTreeOptimized()).rejects.toThrow(
        'Syntax error in SQL statement',
      );
      expect(prismaService.$queryRaw).toHaveBeenCalledWith([
        `SELECT * FROM core.rbac_menu()`,
      ]);
    });

    // Negative Case: Permission Denied Error
    it('harus melempar error ketika tidak ada permission untuk mengakses function', async () => {
      const permissionError = new Error('Permission denied');
      permissionError.name = 'PrismaClientKnownRequestError';
      (prismaService.$queryRaw as jest.Mock).mockRejectedValue(permissionError);

      await expect(datasource.getFunctionTreeOptimized()).rejects.toThrow(
        'Permission denied',
      );
      expect(prismaService.$queryRaw).toHaveBeenCalledWith([
        `SELECT * FROM core.rbac_menu()`,
      ]);
    });

    // Edge Case: Null Values dalam Result
    it('harus menangani null values dalam result dengan benar', async () => {
      const mockResult = [
        {
          function_id: '1',
          function_nm: 'Valid Menu',
          function_slug: '/valid',
          children: [],
        },
        {
          function_id: null,
          function_nm: 'Invalid Menu',
          function_slug: null,
          children: null,
        },
      ];
      (prismaService.$queryRaw as jest.Mock).mockResolvedValue(mockResult);

      const result = await datasource.getFunctionTreeOptimized();
      expect(result).toEqual(mockResult);
      expect(result).toHaveLength(2);
      expect(result[0].function_id).toBe('1');
      expect(result[1].function_id).toBeNull();
    });

    // Edge Case: Empty String Values
    it('harus menangani empty string values dengan benar', async () => {
      const mockResult: MenuEntity[] = [
        {
          function_id: '',
          function_nm: '',
          function_slug: '',
          children: [],
        },
      ];
      (prismaService.$queryRaw as jest.Mock).mockResolvedValue(mockResult);

      const result = await datasource.getFunctionTreeOptimized();
      expect(result).toEqual(mockResult);
      expect(result[0].function_id).toBe('');
      expect(result[0].function_nm).toBe('');
      expect(result[0].function_slug).toBe('');
    });

    // Edge Case: Very Large Dataset
    it('harus menangani dataset yang sangat besar', async () => {
      const largeDataset: MenuEntity[] = Array.from(
        { length: 1000 },
        (_, index) => ({
          function_id: `${index + 1}`,
          function_nm: `Menu ${index + 1}`,
          function_slug: `/menu-${index + 1}`,
          children: [],
        }),
      );
      (prismaService.$queryRaw as jest.Mock).mockResolvedValue(largeDataset);

      const result = await datasource.getFunctionTreeOptimized();
      expect(result).toHaveLength(1000);
      expect(result[0].function_id).toBe('1');
      expect(result[999].function_id).toBe('1000');
      expect(prismaService.$queryRaw).toHaveBeenCalledTimes(1);
    });

    // Edge Case: Undefined Result dari Database
    it('harus menangani undefined result dari database', async () => {
      (prismaService.$queryRaw as jest.Mock).mockResolvedValue(undefined);

      const result = await datasource.getFunctionTreeOptimized();
      expect(result).toBeUndefined();
      expect(prismaService.$queryRaw).toHaveBeenCalledWith([
        `SELECT * FROM core.rbac_menu()`,
      ]);
    });

    // Performance Test: Multiple Calls
    it('harus dapat menangani multiple calls secara bersamaan', async () => {
      const mockResult: MenuEntity[] = [
        {
          function_id: '1',
          function_nm: 'Test Menu',
          function_slug: '/test',
          children: [],
        },
      ];
      (prismaService.$queryRaw as jest.Mock).mockResolvedValue(mockResult);

      const promises = Array.from({ length: 5 }, () =>
        datasource.getFunctionTreeOptimized(),
      );
      const results = await Promise.all(promises);

      expect(results).toHaveLength(5);
      results.forEach((result) => {
        expect(result).toEqual(mockResult);
      });
      expect(prismaService.$queryRaw).toHaveBeenCalledTimes(5);
    });
  });
});
