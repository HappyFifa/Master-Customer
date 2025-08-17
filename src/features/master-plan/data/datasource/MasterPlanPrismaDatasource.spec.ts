import { MasterPlanPrismaDatasource } from './MasterPlanPrismaDatasource';
import { MasterPlanEntity } from '../../domain/entity/MasterPlanEntity';

describe('MasterPlanPrismaDatasource', () => {
  let datasource: MasterPlanPrismaDatasource;
  let prisma: any;

  beforeEach(() => {
    prisma = {
      plan: {
        findMany: jest.fn(),
        count: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
    };
    datasource = new MasterPlanPrismaDatasource(prisma);
  });

  describe('findAll', () => {
    it('should return paginated data (positive case)', async () => {
      prisma.plan.findMany.mockResolvedValue([{ planCd: 'A', planNm: 'Test' }]);
      prisma.plan.count.mockResolvedValue(1);
      const filters = { page: 1, limit: 10 };
      const result = await datasource.findAll(filters);
      expect(result.data.length).toBe(1);
      expect(result.totalItems).toBe(1);
    });
    it('should handle empty result (edge case)', async () => {
      prisma.plan.findMany.mockResolvedValue([]);
      prisma.plan.count.mockResolvedValue(0);
      const filters = { page: 1, limit: 10 };
      const result = await datasource.findAll(filters);
      expect(result).toEqual({ data: [], totalItems: 0, currentPage: 1, totalPages: 0 });
    });
    it('should pass all params to prisma (parameter combination)', async () => {
      prisma.plan.findMany.mockResolvedValue([]);
      prisma.plan.count.mockResolvedValue(0);
      const filters = { page: 2, limit: 5, quickSearch: 'search', search: [{ field: 'description', type: 'string', operator: 'contains', value: 'search' }], sort: [{ field: 'planCd', direction: 'desc' as 'desc' }] };
       await datasource.findAll(filters);
       expect(prisma.plan.findMany).toHaveBeenCalled();
       expect(prisma.plan.count).toHaveBeenCalled();
    });
    it('should throw error if prisma fails (negative case)', async () => {
      prisma.plan.findMany.mockRejectedValue(new Error('DB error'));
      prisma.plan.count.mockResolvedValue(0);
      const filters = { page: 1, limit: 10 };
      await expect(datasource.findAll(filters)).rejects.toThrow('DB error');
    });
  });

  // Tambahkan test untuk create, update, delete jika ada methodnya
});
