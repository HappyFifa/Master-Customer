import { MasterPlanCreateUsecase } from './MasterPlanCreateUsecase';
describe('MasterPlanCreateUsecase', () => {
  let usecase: MasterPlanCreateUsecase;
  let repository: any;
  beforeEach(() => {
    repository = { create: jest.fn() };
    usecase = new MasterPlanCreateUsecase(repository);
  });
  it('should create data (positive case)', async () => {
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
    repository.create.mockResolvedValue(entity);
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
    repository.create.mockRejectedValue(new Error('DB error'));
    await expect(usecase.execute(entity)).rejects.toThrow('DB error');
  });
  it('should handle edge case: empty entity', async () => {
    repository.create.mockResolvedValue(undefined);
    expect(await usecase.execute(undefined as any)).toBeUndefined();
  });
});
