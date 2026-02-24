import { MasterPlanUpdateUsecase } from './MasterPlanUpdateUsecase';
describe('MasterPlanUpdateUsecase', () => {
  let usecase: MasterPlanUpdateUsecase;
  let repository: any;
  beforeEach(() => {
    repository = { update: jest.fn() };
    usecase = new MasterPlanUpdateUsecase(repository);
  });
  it('should update data (positive case)', async () => {
    const entity = new (require('../entity/MasterPlanEntity').MasterPlanEntity)(
      'A',
      'Plan A',
      'desc',
      10,
      100,
      1000,
      false,
      true,
      new Date('2023-01-01'),
      'admin',
    );
    repository.update.mockResolvedValue(entity);
    expect(await usecase.execute(entity)).toEqual(entity);
  });
  it('should throw error if repository fails (negative case)', async () => {
    const entity = new (require('../entity/MasterPlanEntity').MasterPlanEntity)(
      'A',
      'Plan A',
      'desc',
      10,
      100,
      1000,
      false,
      true,
      new Date('2023-01-01'),
      'admin',
    );
    repository.update.mockRejectedValue(new Error('DB error'));
    await expect(usecase.execute(entity)).rejects.toThrow('DB error');
  });
  it('should handle edge case: empty entity', async () => {
    repository.update.mockResolvedValue(undefined);
    expect(await usecase.execute(undefined as any)).toBeUndefined();
  });
});
