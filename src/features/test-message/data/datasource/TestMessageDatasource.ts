// File : src/features/test-message/data/datasource/TestMessageDatasource.ts
// This class can be used to interact with the data source for test messages.
// It can be extended to include methods for fetching, creating, updating, and deleting messages.
// For now, it serves as a placeholder for future data source interactions.

import { Injectable } from '@nestjs/common';
import {
  CreateTestMessageDto,
  TestMessageEntity as Entity,
} from '../../domain/entity/TestMessageEntity';
import { RedisService } from '../../../../core/services/redis.service';

export interface ITestMessageDatasource {
  create(req: CreateTestMessageDto): Promise<void>;
  getAll(): Promise<Entity[] | null>;
  findById(id: string): Promise<Entity | null>;
  update(message: Entity): Promise<void>;
  delete(id: string): Promise<void>;
}

@Injectable()
export class TestMessageDatasource implements ITestMessageDatasource {
  constructor(private readonly redis: RedisService) {}

  async create(req: CreateTestMessageDto): Promise<void> {
    await this.redis.getClient().set(req.id, JSON.stringify(req));
  }

  async getAll(): Promise<Entity[] | null> {
    const client = this.redis.getClient();
    const keys = await client.keys('*'); // Consider using a prefix for production
    if (keys.length === 0) return null;
    const values = await client.mget(keys);
    return values
      .filter((raw: string | null) => raw !== null)
      .map((raw: string) => JSON.parse(raw));
  }
  async findById(id: string): Promise<Entity | null> {
    const raw = await this.redis.getClient().get(id);
    return raw ? JSON.parse(raw) : null;
  }

  async update(message: Entity): Promise<void> {
    await this.redis.getClient().set(message.id, JSON.stringify(message));
  }

  async delete(id: string): Promise<void> {
    await this.redis.getClient().del(id);
  }
}
