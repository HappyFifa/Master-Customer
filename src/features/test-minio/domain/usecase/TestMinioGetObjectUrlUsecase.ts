import { Inject, Injectable } from '@nestjs/common';
import { ITestMinioRepository } from '../repository/ITestMinioRepository';

@Injectable()
export class TestMinioGetObjectUrlUsecase {
  constructor(
    // private readonly testMinioRepository: ITestMinioRepository
    @Inject('ITestMinioRepository')
    private readonly testMinioRepository: ITestMinioRepository,
  ) {}

  execute(objectName: string): Promise<string> {
    return this.testMinioRepository.getObjectUrl(objectName);
  }
}
