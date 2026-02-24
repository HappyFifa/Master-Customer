// Entitas domain untuk fitur Plant
// File: src/features/plant/domain/entity/PlantEntity.ts

export class PlantEntity {
  constructor(
    public readonly plantId: string,
    public readonly companyId: string,
    public readonly plantNm: string,
    public readonly createdBy: string,
    public readonly createdDt: Date,
    public readonly changedBy: string,
    public readonly changedDt: Date,
  ) {}
}
