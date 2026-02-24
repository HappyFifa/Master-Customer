import { Inject, Injectable } from '@nestjs/common';
import { ITestMinioRepository } from '../repository/ITestMinioRepository';

@Injectable()
export class TestMinioUploadObjectUsecase {
  constructor(
    // private readonly testMinioRepository: ITestMinioRepository
    @Inject('ITestMinioRepository')
    private readonly testMinioRepository: ITestMinioRepository,
  ) {}

  async execute(
    objectName: string,
    buffer: Buffer,
    mimeType: string,
  ): Promise<string> {
    // Validate inputs if necessary
    if (!objectName || !buffer || !mimeType) {
      throw new Error('Invalid input parameters');
    }

    // Call the repository method to upload the object
    return this.testMinioRepository.uploadObject(objectName, buffer, mimeType);
  }
}
