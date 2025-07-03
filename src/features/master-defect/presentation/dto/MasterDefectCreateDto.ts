import { IsNotEmpty, IsNumber, IsOptional, IsString, MaxLength } from 'class-validator';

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

  @IsOptional()
  rowguid?: string;
}
