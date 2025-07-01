// File : src/features/master-defect/domain/entity/MasterDefectEntity.ts
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class MasterDefectEntity {
  constructor(
    public readonly areaId: number,
    public readonly dfctId: number,
    public readonly rowguid: string,
    public readonly idfctNo?: number,
    public readonly idfct?: string,
  ) {}
  // areaId: number;
  // dfctId: number;
  // idfctNo?: number;
  // @IsNotEmpty()
  // @IsString()
  // @MaxLength(22)
  // idfct?: string;
  // rowguid: string;
}

export class MasterDefectCreateDto {
  areaId: number;
  dfctId: number;
  idfctNo?: number;

  @IsNotEmpty()
  @IsString()
  @MaxLength(22)
  idfct?: string;

  rowguid: string;
}
