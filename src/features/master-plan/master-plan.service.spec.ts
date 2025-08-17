import { MasterPlanService } from './master-plan.service';
import { MasterPlanPagingUsecase } from './domain/usecase/MasterPlanPagingUsecase';
import { MasterPlanCreateUsecase } from './domain/usecase/MasterPlanCreateUsecase';
import { MasterPlanUpdateUsecase } from './domain/usecase/MasterPlanUpdateUsecase';
import { MasterPlanDeleteUsecase } from './domain/usecase/MasterPlanDeleteUsecase';
import { MasterPlanEntity } from './domain/entity/MasterPlanEntity';

describe('MasterPlanService', () => {
  let service: MasterPlanService;
  let pagingUsecase: any;
  let createUsecase: any;
  let updateUsecase: any;
  let deleteUsecase: any;

  beforeEach(() => {
    pagingUsecase = { execute: jest.fn() };
    createUsecase = { execute: jest.fn() };
    updateUsecase = { execute: jest.fn() };
    deleteUsecase = { execute: jest.fn() };
    service = new MasterPlanService(pagingUsecase, createUsecase, updateUsecase, deleteUsecase);
  });

  describe('paging', () => {
    it('should return paginated data (positive case)', async () => {
      const result = { data: [], total: 0, page: 1, limit: 10 };
      pagingUsecase.execute.mockResolvedValue(result);
      const filters = { page: 1, limit: 10 };
      expect(await service.paging(filters)).toEqual(result);
    });
    it('should pass all params to usecase (parameter combination)', async () => {
      const result = { data: [], total: 0 };
      pagingUsecase.execute.mockResolvedValue(result);
      const filters = { page: 2, limit: 5, search: [{ field: 'description', type: 'string', operator: 'contains', value: 'search' }], sort: [{ field: 'planCd', direction: 'desc' as 'desc' }] };
      await service.paging(filters);
      expect(pagingUsecase.execute).toHaveBeenCalledWith(filters);
    });
    it('should handle edge case: limit 0', async () => {
      pagingUsecase.execute.mockResolvedValue({ data: [], total: 0, page: 1, limit: 0 });
      const filters = { page: 1, limit: 0 };
      expect(await service.paging(filters)).toEqual({ data: [], total: 0, page: 1, limit: 0 });
    });
  });

  describe('create', () => {
    it('should create new data (positive case)', async () => {
      const entity = { planCd: 'A', planNm: 'Test' } as MasterPlanEntity;
      createUsecase.execute.mockResolvedValue(entity);
      expect(await service.create(entity)).toEqual(entity);
    });
    it('should throw error if invalid entity (negative case)', async () => {
      createUsecase.execute.mockRejectedValue(new Error('Invalid'));
      await expect(service.create({} as any)).rejects.toThrow('Invalid');
    });
  });

  describe('update', () => {
    it('should update data (positive case)', async () => {
      const entity = { planCd: 'A', planNm: 'Test' } as MasterPlanEntity;
      updateUsecase.execute.mockResolvedValue(entity);
      expect(await service.update(entity)).toEqual(entity);
    });
    it('should throw error if not found (negative case)', async () => {
      updateUsecase.execute.mockRejectedValue(new Error('Not found'));
      await expect(service.update({} as any)).rejects.toThrow('Not found');
    });
  });

  describe('delete', () => {
    it('should delete data (positive case)', async () => {
      deleteUsecase.execute.mockResolvedValue({ success: true });
      expect(await service.delete('A')).toEqual({ success: true });
    });
    it('should throw error if not found (negative case)', async () => {
      deleteUsecase.execute.mockRejectedValue(new Error('Not found'));
      await expect(service.delete('X')).rejects.toThrow('Not found');
    });
    it('should handle edge case: empty id', async () => {
      deleteUsecase.execute.mockRejectedValue(new Error('Invalid id'));
      await expect(service.delete('')).rejects.toThrow('Invalid id');
    });
  });
});
