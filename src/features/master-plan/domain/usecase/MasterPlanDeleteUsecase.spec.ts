import { MasterPlanDeleteUsecase } from './MasterPlanDeleteUsecase';
describe('MasterPlanDeleteUsecase', () => {
  let usecase: MasterPlanDeleteUsecase;
  let repository: any;
  beforeEach(() => {
    repository = { delete: jest.fn() };
    usecase = new MasterPlanDeleteUsecase(repository);
  });
  it('should delete data (positive case)', async () => {
    repository.delete.mockResolvedValue({ success: true });
    expect(await usecase.execute('A')).toEqual({ success: true });
  });
  it('should throw error if repository fails (negative case)', async () => {
    repository.delete.mockRejectedValue(new Error('DB error'));
    await expect(usecase.execute('A')).rejects.toThrow('DB error');
  });
  it('should handle edge case: empty id', async () => {
    repository.delete.mockResolvedValue(undefined);
    expect(await usecase.execute('')).toBeUndefined();
  });
});
