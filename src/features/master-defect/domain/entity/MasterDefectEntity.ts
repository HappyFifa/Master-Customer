// File : src/features/master-defect/domain/entity/MasterDefectEntity.ts
import { IsNotEmpty, IsNumber, IsOptional, IsString, MaxLength } from 'class-validator';

export class MasterDefectEntity {
  constructor(
    public readonly areaId: number,
    public readonly dfctId: number,
    public readonly rowguid: string,
    public readonly idfctNo?: number,
    public readonly idfct?: string,
  ) {}
}

export class MasterDefectCreateDto {
  @IsNumber()
  areaId: number;

  @IsNumber()
  dfctId: number;

  @IsOptional()
  @IsNumber()
  idfctNo?: number;

  @IsNotEmpty()
  @IsString()
  @MaxLength(22)
  idfct: string;

  @IsNotEmpty()
  @IsString()
  rowguid: string;
}