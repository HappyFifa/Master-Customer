// File : src/features/master-defect/domain/entity/MasterDefectEntity.ts
import { IsNotEmpty, IsNumber, IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';

export class MasterDefectEntity {
  constructor(
    public readonly areaId: number,
    public readonly dfctId: number,
    public readonly rowguid?: string,
    public readonly idfctNo?: number,
    public readonly idfct?: string,
  ) {}
}