import { Test, TestingModule } from '@nestjs/testing';
import { RbacService } from '../../features/auth/rbac.service';
import { RbacDatasource } from '../../features/auth/data/datasource/RbacDatasource';
import { RbacRepository } from '../../features/auth/domain/repository/RbacRepository';
import { UserDatasource } from '../../features/auth/data/datasource/UserDatasource';
import { PrismaService } from '../../core/services/prisma.service';
import {
  RbacFeatureEntity,
  RbacCheckParams,
} from '../../features/auth/domain/entity/RbacEntity';
import {
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';

describe('Tes RBAC Feature Access', () => {
  let rbacService: RbacService;
  let rbacDatasource: RbacDatasource;
  let rbacRepository: RbacRepository;
  let prismaService: PrismaService;

  const mockCompanyId = 'test-company-123';
  const mockRoleId = 'test-role-456';
  const mockFunctionId = 'master-plan';

  beforeEach(async () => {
    const mockRbacRepository = {
      getRoleFeatures: jest.fn(),
      checkRoleAccess: jest.fn(),
      checkMultipleFunctions: jest.fn(),
      hasAnyAccess: jest.fn(),
      verifyUserPermission: jest.fn(),
    };

    const mockPrismaService = {
      $queryRaw: jest.fn(),
      $queryRawUnsafe: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RbacService,
        RbacDatasource,
        UserDatasource,
        {
          provide: 'IRbacRepository',
          useValue: mockRbacRepository,
        },
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    rbacService = module.get<RbacService>(RbacService);
    rbacDatasource = module.get<RbacDatasource>(RbacDatasource);
    rbacRepository = module.get('IRbacRepository');
    prismaService = module.get<PrismaService>(PrismaService);
  });

  describe('RbacDatasource.getRoleFeatures', () => {
    it('harus mengembalikan daftar fitur yang tersedia untuk role', async () => {
      // Mock response dari database
      const mockDbResponse = [
        {
          features: [
            { action: 'add', feature_id: 'master-plan' },
            { action: 'edit', feature_id: 'master-plan' },
            { action: 'delete', feature_id: 'master-plan' },
          ],
        },
      ];

      (prismaService.$queryRawUnsafe as jest.Mock).mockResolvedValue(
        mockDbResponse,
      );

      const params: RbacCheckParams = {
        company_id: mockCompanyId,
        role_id: mockRoleId,
        function_id: mockFunctionId,
      };

      const result = await rbacDatasource.getRoleFeatures(params);

      expect(result).toBeInstanceOf(RbacFeatureEntity);
      expect(result.company_id).toBe(mockCompanyId);
      expect(result.role_id).toBe(mockRoleId);
      expect(result.function_id).toBe(mockFunctionId);
      expect(result.features).toHaveLength(3);
      expect(result.features[0]).toEqual({
        action: 'add',
        feature_id: 'master-plan',
      });
      expect(result.features[1]).toEqual({
        action: 'edit',
        feature_id: 'master-plan',
      });
      expect(result.features[2]).toEqual({
        action: 'delete',
        feature_id: 'master-plan',
      });
    });

    it('harus mengembalikan array kosong jika tidak ada fitur yang tersedia', async () => {
      const mockDbResponse = [
        {
          features: [],
        },
      ];

      (prismaService.$queryRawUnsafe as jest.Mock).mockResolvedValue(
        mockDbResponse,
      );

      const params: RbacCheckParams = {
        company_id: mockCompanyId,
        role_id: mockRoleId,
        function_id: mockFunctionId,
      };

      const result = await rbacDatasource.getRoleFeatures(params);

      expect(result).toBeInstanceOf(RbacFeatureEntity);
      expect(result.features).toHaveLength(0);
    });

    it('harus melempar BadRequestException untuk parameter yang tidak valid', async () => {
      const invalidParams: RbacCheckParams = {
        company_id: '',
        role_id: mockRoleId,
        function_id: mockFunctionId,
      };

      await expect(
        rbacDatasource.getRoleFeatures(invalidParams),
      ).rejects.toThrow(BadRequestException);
    });

    it('harus melempar InternalServerErrorException saat terjadi error database', async () => {
      (prismaService.$queryRawUnsafe as jest.Mock).mockRejectedValue(
        new Error('Database connection failed'),
      );

      const params: RbacCheckParams = {
        company_id: mockCompanyId,
        role_id: mockRoleId,
        function_id: mockFunctionId,
      };

      await expect(rbacDatasource.getRoleFeatures(params)).rejects.toThrow(
        InternalServerErrorException,
      );
    });
  });

  describe('RbacService.getRoleFeatures', () => {
    it('harus mengembalikan hasil dari repository', async () => {
      const mockFeatureEntity = RbacFeatureEntity.create(
        mockCompanyId,
        mockRoleId,
        mockFunctionId,
        [
          { action: 'add', feature_id: 'master-plan' },
          { action: 'edit', feature_id: 'master-plan' },
        ],
      );

      jest
        .spyOn(rbacRepository, 'getRoleFeatures')
        .mockResolvedValue(mockFeatureEntity);

      const params: RbacCheckParams = {
        company_id: mockCompanyId,
        role_id: mockRoleId,
        function_id: mockFunctionId,
      };

      const result = await rbacService.getRoleFeatures(params);

      expect(result).toBe(mockFeatureEntity);
      expect(rbacRepository.getRoleFeatures).toHaveBeenCalledWith(params);
    });

    it('harus melempar BadRequestException jika repository melempar BadRequestException', async () => {
      const badRequestError = new BadRequestException('Invalid parameters');
      jest
        .spyOn(rbacRepository, 'getRoleFeatures')
        .mockRejectedValue(badRequestError);

      const params: RbacCheckParams = {
        company_id: mockCompanyId,
        role_id: mockRoleId,
        function_id: mockFunctionId,
      };

      await expect(rbacService.getRoleFeatures(params)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('harus melempar InternalServerErrorException untuk error lainnya', async () => {
      const genericError = new Error('Some unexpected error');
      jest
        .spyOn(rbacRepository, 'getRoleFeatures')
        .mockRejectedValue(genericError);

      const params: RbacCheckParams = {
        company_id: mockCompanyId,
        role_id: mockRoleId,
        function_id: mockFunctionId,
      };

      await expect(rbacService.getRoleFeatures(params)).rejects.toThrow(
        InternalServerErrorException,
      );
    });
  });

  describe('RbacFeatureEntity', () => {
    it('harus membuat instance dengan benar menggunakan factory method', () => {
      const features = [
        { action: 'add', feature_id: 'master-plan' },
        { action: 'edit', feature_id: 'master-plan' },
      ];

      const entity = RbacFeatureEntity.create(
        mockCompanyId,
        mockRoleId,
        mockFunctionId,
        features,
      );

      expect(entity.company_id).toBe(mockCompanyId);
      expect(entity.role_id).toBe(mockRoleId);
      expect(entity.function_id).toBe(mockFunctionId);
      expect(entity.features).toEqual(features);
    });

    it('harus memeriksa apakah action tersedia dengan benar', () => {
      const features = [
        { action: 'add', feature_id: 'master-plan' },
        { action: 'edit', feature_id: 'master-plan' },
      ];

      const entity = RbacFeatureEntity.create(
        mockCompanyId,
        mockRoleId,
        mockFunctionId,
        features,
      );

      expect(entity.hasAction('add')).toBe(true);
      expect(entity.hasAction('edit')).toBe(true);
      expect(entity.hasAction('delete')).toBe(false);
    });

    it('harus mengembalikan daftar action yang tersedia', () => {
      const features = [
        { action: 'add', feature_id: 'master-plan' },
        { action: 'edit', feature_id: 'master-plan' },
        { action: 'view', feature_id: 'master-plan' },
      ];

      const entity = RbacFeatureEntity.create(
        mockCompanyId,
        mockRoleId,
        mockFunctionId,
        features,
      );

      const availableActions = entity.getAvailableActions();
      expect(availableActions).toEqual(['add', 'edit', 'view']);
    });

    it('harus mengembalikan context informasi dengan benar', () => {
      const features = [{ action: 'add', feature_id: 'master-plan' }];

      const entity = RbacFeatureEntity.create(
        mockCompanyId,
        mockRoleId,
        mockFunctionId,
        features,
      );

      const context = entity.getFeatureContext();
      expect(context).toEqual({
        company_id: mockCompanyId,
        role_id: mockRoleId,
        function_id: mockFunctionId,
        total_features: 1,
        available_actions: ['add'],
      });
    });
  });

  describe('Integrasi dengan @Auth decorator', () => {
    it('harus mendukung pengecekan akses dengan format function_id/action', async () => {
      // Simulasi pengecekan untuk @Auth('master-plan/add')
      const mockFeatureEntity = RbacFeatureEntity.create(
        mockCompanyId,
        mockRoleId,
        'master-plan',
        [
          { action: 'add', feature_id: 'master-plan' },
          { action: 'edit', feature_id: 'master-plan' },
        ],
      );

      jest
        .spyOn(rbacRepository, 'getRoleFeatures')
        .mockResolvedValue(mockFeatureEntity);

      const params: RbacCheckParams = {
        company_id: mockCompanyId,
        role_id: mockRoleId,
        function_id: 'master-plan',
      };

      const result = await rbacService.getRoleFeatures(params);

      // Verifikasi bahwa action 'add' tersedia
      expect(result.hasAction('add')).toBe(true);
      // Verifikasi bahwa action 'delete' tidak tersedia
      expect(result.hasAction('delete')).toBe(false);
    });

    it('harus menangani berbagai kombinasi function_id dan action', async () => {
      const testCases = [
        {
          function_id: 'user-management',
          available_actions: ['view', 'add'],
          test_action: 'add',
          expected: true,
        },
        {
          function_id: 'user-management',
          available_actions: ['view', 'add'],
          test_action: 'delete',
          expected: false,
        },
        {
          function_id: 'reporting',
          available_actions: ['view'],
          test_action: 'view',
          expected: true,
        },
      ];

      for (const testCase of testCases) {
        const mockFeatureEntity = RbacFeatureEntity.create(
          mockCompanyId,
          mockRoleId,
          testCase.function_id,
          testCase.available_actions.map((action) => ({
            action,
            feature_id: testCase.function_id,
          })),
        );

        jest
          .spyOn(rbacRepository, 'getRoleFeatures')
          .mockResolvedValue(mockFeatureEntity);

        const params: RbacCheckParams = {
          company_id: mockCompanyId,
          role_id: mockRoleId,
          function_id: testCase.function_id,
        };

        const result = await rbacService.getRoleFeatures(params);
        expect(result.hasAction(testCase.test_action)).toBe(testCase.expected);
      }
    });
  });
});
