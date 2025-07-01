import { Injectable } from '@nestjs/common';
import { TestMinioUploadObjectUsecase } from './domain/usecase/TestMinioUploadObjectUsecase';
import { TestMinioGetObjectUrlUsecase } from './domain/usecase/TestMinioGetObjectUrlUsecase';
import { TestMinioDeleteObjectUsecase } from './domain/usecase/TestMinioDeleteObjectUsecase';

@Injectable()
export class TestMinioService {
  constructor(
    private readonly uploadUsecase: TestMinioUploadObjectUsecase,
    private readonly getUrlUseCase: TestMinioGetObjectUrlUsecase,
    private readonly deleteUseCase: TestMinioDeleteObjectUsecase,
  ) {
    // Initialization logic can go here if needed
  }

  async uploadFile(file: Express.Multer.File): Promise<{ url: string }> {
    const objectName = Date.now() + '_' + file.originalname;
    await this.uploadUsecase.execute(objectName, file.buffer, file.mimetype);
    const url = await this.getUrlUseCase.execute(objectName);
    return { url };
  }

  async getFileUrl(objectName: string): Promise<string> {
    return this.getUrlUseCase.execute(objectName);
  }

  async deleteFile(objectName: string): Promise<void> {
    return this.deleteUseCase.execute(objectName);
  }
}
