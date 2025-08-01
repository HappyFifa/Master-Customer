
// Entitas domain untuk fitur MasterPlan
// File: src/features/master-plan/domain/entity/MasterPlanEntity.ts

export class MasterPlanEntity {
  constructor(
    public readonly planCd: string,
    public readonly planNm: string,
    public readonly description: string | null,
    public readonly userLimit: number,
    public readonly storageLimit: number,
    public readonly price: number,
    public readonly isTrial: boolean,
    public readonly isActive: boolean,
    public readonly createdDt: Date,
    public readonly createdBy: string
  ) {}
}
