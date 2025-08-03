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
    expect(await usecase.execute(1, 10)).toEqual({ data: [], total: 0 });
  });
  it('should pass all params to repository (parameter combination)', async () => {
    repository.findAll.mockResolvedValue({});
    await usecase.execute(2, 5, 'search', 'planCd', 'desc', ['planCd'], { planCd: 'A' });
    expect(repository.findAll).toHaveBeenCalledWith(2, 5, 'search', 'planCd', 'desc', ['planCd'], { planCd: 'A' });
  });
  it('should throw error if repository fails (negative case)', async () => {
    repository.findAll.mockRejectedValue(new Error('DB error'));
    await expect(usecase.execute(1, 10)).rejects.toThrow('DB error');
  });
});
