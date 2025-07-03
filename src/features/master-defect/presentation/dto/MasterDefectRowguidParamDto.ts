import { IsNotEmpty, IsString } from "class-validator";

export class MasterDefectRowguidParamDto {
  @IsNotEmpty()
  @IsString()
  rowguid: string;
}