import { ITestMessageRepository } from '../repository/TestMessageRepository';
import {
  CreateTestMessageDto,
  TestMessageEntity as Entity,
} from '../entity/TestMessageEntity';
import { Inject, Injectable } from '@nestjs/common';

@Injectable()
export class CreateTestMessageUseCase {
  constructor(
    // private readonly repo: TestMessageRepository
    @Inject('ITestMessageRepository')
    private readonly repo: ITestMessageRepository,
  ) {}

  async execute(req: CreateTestMessageDto): Promise<void> {
    await this.repo.create(req);
  }
}
