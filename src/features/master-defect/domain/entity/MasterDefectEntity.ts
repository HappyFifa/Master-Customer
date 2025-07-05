// File : src/features/master-defect/domain/entity/MasterDefectEntity.ts
export class MasterDefectEntity {
  constructor(
    public readonly areaId: number,
    public readonly dfctId: number,
    public readonly idfctNo: number,
    public readonly idfct?: string,
    public readonly rowguid?: string,
  ) {}
}