import {
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { TestMinioService } from './test-minio.service';
import {
  FileUrlResponseDto,
  ObjectNameParamDto,
  UploadFileResponseDto,
} from './domain/entity/TestMinioEntity';
import { multerOptions } from '../../core/utils/multer.config';
import { Auth } from '../../core/guard/composite-auth.guard';

@ApiTags('MinIO')
@Controller('test-minio')
export class TestMinioController {
  constructor(private readonly minioService: TestMinioService) {}

  @Post('upload')
  @UseInterceptors(FileInterceptor('file', multerOptions)) // ⬅️ INI PENTING!
  @ApiOperation({ summary: 'Upload file to MinIO' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Upload success',
    type: UploadFileResponseDto,
  })
  async uploadFile(
    @UploadedFile() file: Express.Multer.File,
  ): Promise<UploadFileResponseDto> {
    return this.minioService.uploadFile(file);
  }

  @Get(':objectName/url')
  @ApiOperation({ summary: 'Get public URL for file in MinIO' })
  @ApiResponse({ status: 200, type: FileUrlResponseDto })
  async getFileUrl(
    @Param() params: ObjectNameParamDto,
  ): Promise<FileUrlResponseDto> {
    const url = await this.minioService.getFileUrl(params.objectName);
    return { url };
  }

  @ApiBearerAuth('access-token')
  @Auth('admin') // ⛔ hanya admin yang bisa
  @Delete(':objectName')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete file from MinIO' })
  @ApiResponse({ status: 204, description: 'No Content' })
  async deleteFile(@Param() params: ObjectNameParamDto): Promise<void> {
    await this.minioService.deleteFile(params.objectName);
  }
}
