import { Injectable } from '@nestjs/common';
import { TestMessageDatasource } from '../../data/datasource/TestMessageDatasource';
import {
  CreateTestMessageDto,
  TestMessageEntity as Entity,
} from '../../domain/entity/TestMessageEntity';

export interface ITestMessageRepository {
  create(req: CreateTestMessageDto): Promise<void>;
  findById(id: string): Promise<Entity | null>;
  getAll(): Promise<Entity[] | null>;
  update(message: Entity): Promise<void>;
  delete(id: string): Promise<void>;
}

@Injectable()
export class TestMessageRepository implements ITestMessageRepository {
  constructor(private readonly datasource: TestMessageDatasource) {}

  async create(req: CreateTestMessageDto): Promise<void> {
    await this.datasource.create(req);
  }

  async getAll(): Promise<Entity[] | null> {
    return this.datasource.getAll();
  }

  async findById(id: string): Promise<Entity | null> {
    return this.datasource.findById(id);
  }

  async update(message: Entity): Promise<void> {
    await this.datasource.update(message);
  }

  async delete(id: string): Promise<void> {
    await this.datasource.delete(id);
  }
}
