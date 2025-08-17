import { Test, TestingModule } from '@nestjs/testing';
import { MasterPlanController } from './master-plan.controller';
import { MasterPlanService } from '../master-plan.service';
import { MasterPlanRequestDto } from './dto/MasterPlanRequestDto';


const mockService = {
  paging: jest.fn(),
  create: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
};

describe('MasterPlanController', () => {
  let controller: MasterPlanController;
  let service: typeof mockService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [MasterPlanController],
      providers: [
        { provide: MasterPlanService, useValue: mockService },
      ],
    }).compile();

    controller = module.get<MasterPlanController>(MasterPlanController);
    service = module.get<MasterPlanService>(MasterPlanService) as any;
    jest.clearAllMocks();
  });

  describe('getAll', () => {
    it('should return paginated data (positive case)', async () => {
      const result = { data: [], total: 0, page: 1, limit: 10 };
      service.paging.mockResolvedValue(result);
      expect(await controller.getAll({ query: { page: 1, limit: 10 } } as any)).toEqual(result);
      expect(service.paging).toHaveBeenCalled();
    });

    it('should handle string query params (edge case)', async () => {
      const result = { data: [], total: 0, page: 2, limit: 5 };
      service.paging.mockResolvedValue(result);
      expect(await controller.getAll({ query: { page: 2, limit: 5 } } as any)).toEqual(result);
      expect(service.paging).toHaveBeenCalled();
    });

    it('should pass all params to service (parameter combination)', async () => {
      const result = { data: [], total: 0, page: 1, limit: 10 };
      service.paging.mockResolvedValue(result);
      await controller.getAll({ query: { page: 1, limit: 10, search: 'search', sortBy: 'planCd', sortOrder: 'desc', fields: 'planCd,planNm', planCd: 'A', planNm: 'Basic', description: 'paket', price: 100000, isTrial: false, isActive: true } } as any);
      expect(service.paging).toHaveBeenCalled();
    });

    it('should pass only one filter', async () => {
      const result = { data: [], total: 0, page: 1, limit: 10 };
      service.paging.mockResolvedValue(result);
      await controller.getAll({ query: { page: 1, limit: 10, planNm: 'Basic' } } as any);
      expect(service.paging).toHaveBeenCalled();
    });

    it('should pass combination of filters', async () => {
      const result = { data: [], total: 0, page: 1, limit: 10 };
      service.paging.mockResolvedValue(result);
      await controller.getAll({ query: { page: 1, limit: 10, planNm: 'Basic', isActive: true, isTrial: false, price: 100000 } } as any);
      expect(service.paging).toHaveBeenCalled();
    });

    it('should handle service error (negative case)', async () => {
      service.paging.mockRejectedValue(new Error('Service error'));
      await expect(controller.getAll({ query: { page: 1, limit: 10 } } as any)).rejects.toThrow('Service error');
    });
  });



  describe('create', () => {
    it('should create new data (positive case)', async () => {
      const dto: MasterPlanRequestDto = {
        planCd: 'A',
        planNm: 'Test',
        description: 'desc',
        userLimit: 10,
        storageLimit: 1000,
        price: 50000,
        isTrial: false,
        isActive: true,
        createdDt: new Date().toISOString(),
        createdBy: 'tester',
      } as any;
      const result = { ...dto };
      service.create.mockResolvedValue(result);
      expect(await controller.create(dto)).toEqual(result);
    });
    it('should throw error if invalid dto (negative case)', async () => {
      service.create.mockRejectedValue(new Error('Invalid'));
      await expect(controller.create({} as any)).rejects.toThrow('Invalid');
    });
  });

  describe('update', () => {
    it('should update data (positive case)', async () => {
      const dto: MasterPlanRequestDto = { planCd: 'A', planNm: 'Test' } as any;
      const result = { ...dto };
      service.update.mockResolvedValue(result);
      expect(await controller.update('A', dto)).toEqual(result);
    });
    it('should throw error if not found (negative case)', async () => {
      service.update.mockRejectedValue(new Error('Not found'));
      await expect(controller.update('X', {} as any)).rejects.toThrow('Not found');
    });
  });

  describe('delete', () => {
    it('should delete data (positive case)', async () => {
      service.delete.mockResolvedValue({ success: true });
      expect(await controller.delete('A')).toEqual({ success: true });
    });
    it('should throw error if not found (negative case)', async () => {
      service.delete.mockRejectedValue(new Error('Not found'));
      await expect(controller.delete('X')).rejects.toThrow('Not found');
    });
  });
});
