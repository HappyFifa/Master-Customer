import { IsNotEmpty, IsNumber, IsOptional, IsString, MaxLength } from 'class-validator';

export class MasterDefectFindDto {
  @IsNumber()
  areaId: number;

  @IsNumber()
  dfctId: number;

  @IsNumber()
  idfctNo?: number;
}
