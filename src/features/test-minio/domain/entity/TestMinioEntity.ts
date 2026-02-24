// File : TestMinioEntity.ts

import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class MasterDefectEntity {
  objectName: string; // Attribute class
  buffer: string;
  mimeType: string;
}

export class UploadDto {
  @ApiProperty({ type: 'string', format: 'binary' })
  @IsNotEmpty()
  file: any;
}

export class FileUrlResponseDto {
  @ApiProperty({ description: 'Presigned URL to access the file' })
  url: string;
}

export class UploadFileResponseDto {
  @ApiProperty({ description: 'Public URL of uploaded object' })
  url: string;
}

export class ObjectNameParamDto {
  @ApiProperty({ description: 'Object name stored in MinIO' })
  @IsNotEmpty()
  @IsString()
  objectName: string;
}
