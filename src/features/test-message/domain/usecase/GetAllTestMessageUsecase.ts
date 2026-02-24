import { ITestMessageRepository } from '../repository/TestMessageRepository';
import { TestMessageEntity as Entity } from '../entity/TestMessageEntity';
import { Inject, Injectable } from '@nestjs/common';

@Injectable()
export class GetAllTestMessageUseCase {
  constructor(
    // private readonly repo: TestMessageRepository
    @Inject('ITestMessageRepository')
    private readonly repo: ITestMessageRepository,
  ) {}

  async execute(): Promise<Entity[] | null> {
    return await this.repo.getAll();
  }
}
