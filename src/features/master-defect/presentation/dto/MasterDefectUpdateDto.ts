import { IsOptional, IsString, MaxLength } from "class-validator";

export class MasterDefectUpdateDto {
  @IsOptional()
  @IsString()
  @MaxLength(22)
  idfct?: string;
}