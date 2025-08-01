// src/features/master-plan/presentation/master-plan.controller.ts


import { Controller, Get, Param, Post, Put, Delete, Body, Query, Inject } from '@nestjs/common';
import { MasterPlanService } from '../master-plan.service';
import { MasterPlanRequestDto } from './dto/MasterPlanRequestDto';
import { MasterPlanResponseDto } from './dto/MasterPlanResponseDto';

@Controller('master-plan')
export class MasterPlanController {
  constructor(
    @Inject(MasterPlanService)
    private readonly service: MasterPlanService,
  ) {}

  @Get()
  async getAll(
    @Query('page') page = 1,
    @Query('limit') limit = 10,
    @Query('search') search?: string,
    @Query('sortBy') sortBy?: string,
    @Query('sortOrder') sortOrder?: 'asc' | 'desc',
    @Query('fields') fields?: string,
    @Query() filters?: any,
  ) {
    const selectedFields = fields ? fields.split(',') : undefined;
    return this.service.paging(page, limit, search, sortBy, sortOrder, selectedFields, filters);
  }

  @Get(':id')
  async getById(@Param('id') id: string) {
    // TODO: mapping ke response DTO jika perlu
    return this.service.paging(1, 1, undefined, undefined, undefined, undefined, { planCd: id });
  }

  @Post()
  async create(@Body() dto: MasterPlanRequestDto) {
    // TODO: mapping ke entity jika perlu
    return this.service.create(dto as any);
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() dto: MasterPlanRequestDto) {
    // TODO: mapping ke entity jika perlu
    return this.service.update({ ...dto, planCd: id } as any);
  }

  @Delete(':id')
  async delete(@Param('id') id: string) {
    return this.service.delete(id);
  }
}
