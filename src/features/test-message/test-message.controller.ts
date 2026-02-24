// File : src/features/test-message/test-message.controller.ts

import { Body, Controller, Get, Post } from '@nestjs/common';
import {
  CreateTestMessageDto,
  TestMessageEntity as Entity,
} from './domain/entity/TestMessageEntity';
import { TestMessageService as Service } from './test-message.service';
import { ApiBody, ApiOperation } from '@nestjs/swagger';

@Controller('test-message')
export class TestMessageController {
  constructor(private readonly svc: Service) {}

  @ApiOperation({ summary: 'Register a new user' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        content: { type: 'string' },
      },
    },
  })
  @Post()
  async create(@Body() req: CreateTestMessageDto): Promise<void> {
    await this.svc.create(req);
  }

  @Get()
  async getAll(): Promise<Entity[] | null> {
    return await this.svc.getAll();
  }
}
