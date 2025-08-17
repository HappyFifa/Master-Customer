import { MasterPlanPagingUsecase } from './MasterPlanPagingUsecase';
describe('MasterPlanPagingUsecase', () => {
  let usecase: MasterPlanPagingUsecase;
  let repository: any;
  beforeEach(() => {
    repository = { findAll: jest.fn() };
    usecase = new MasterPlanPagingUsecase(repository);
  });
  it('should return paginated data (positive case)', async () => {
    repository.findAll.mockResolvedValue({ data: [], total: 0 });
    const filters = { page: 1, limit: 10 };
    expect(await usecase.execute(filters)).toEqual({ data: [], total: 0 });
  });
  it('should pass all params to repository (parameter combination)', async () => {
    repository.findAll.mockResolvedValue({});
    const filters = { page: 2, limit: 5, search: [{ field: 'description', type: 'string', operator: 'contains', value: 'search' }], sort: [{ field: 'planCd', direction: 'desc' as 'desc' }] };
    await usecase.execute(filters);
    expect(repository.findAll).toHaveBeenCalledWith(filters);
  });
  it('should throw error if repository fails (negative case)', async () => {
    repository.findAll.mockRejectedValue(new Error('DB error'));
    const filters = { page: 1, limit: 10 };
    await expect(usecase.execute(filters)).rejects.toThrow('DB error');
  });
});
