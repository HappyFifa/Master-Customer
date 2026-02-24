import { Injectable } from '@nestjs/common';
import { ITestMinioRepository } from './ITestMinioRepository';
import { TestMinioDatasource } from '../../data/datasource/TestMinioDatasource';

@Injectable()
export class TestMinioRepository implements ITestMinioRepository {
  constructor(private readonly testMinioDatasource: TestMinioDatasource) {}

  async uploadObject(
    objectName: string,
    buffer: Buffer,
    mimeType: string,
  ): Promise<string> {
    return this.testMinioDatasource.upload(objectName, buffer, mimeType);
  }

  async getObjectUrl(objectName: string): Promise<string> {
    return this.testMinioDatasource.getPresignedUrl(objectName);
  }

  async deleteObject(objectName: string): Promise<void> {
    return this.testMinioDatasource.delete(objectName);
  }
}
