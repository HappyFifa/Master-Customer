import { IsNotEmpty, IsNumber, IsOptional, IsString, MaxLength } from 'class-validator';

export class MasterDefectCreateDto {
  @IsNumber()
  areaId: number;

  @IsNumber()
  dfctId: number;

  @IsNumber()
  idfctNo: number;

  @IsOptional()
  @IsString()
  @MaxLength(22)
  idfct?: string;
}
