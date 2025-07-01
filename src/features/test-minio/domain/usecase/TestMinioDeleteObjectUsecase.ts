import { Inject, Injectable } from '@nestjs/common';
import { ITestMinioRepository } from '../repository/ITestMinioRepository';

@Injectable()
export class TestMinioDeleteObjectUsecase {
  constructor(
    // private readonly testMinioRepository: ITestMinioRepository
    @Inject('ITestMinioRepository')
    private readonly testMinioRepository: ITestMinioRepository,
  ) {}

  execute(objectName: string): Promise<void> {
    return this.testMinioRepository.deleteObject(objectName);
  }
}
