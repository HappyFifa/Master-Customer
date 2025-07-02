// File : master-defect.controller.ts
import { Body, Controller, Get, HttpCode, HttpStatus, Post, UseGuards } from '@nestjs/common';
import { MasterDefectService } from './master-defect.service';
import { ApiBearerAuth } from '@nestjs/swagger';
import { Auth } from 'src/core/guard/composite-auth.guard';
import { MasterDefectCreateDto } from './domain/entity/MasterDefectEntity';

@Controller('master-defect')
export class MasterDefectController {
  constructor(private readonly service: MasterDefectService) {}

  @ApiBearerAuth('access-token')
  @Auth('admin') // ⛔ hanya admin yang bisa
  @Get()
  async paging() {
    const page = parseInt(String(1)) || 1; // Default to page 1
    const limit = parseInt(String(10), 10) || 10; // Default
    return this.service.paging(page, limit);
  }
  // @Get(':dfctId')
  // async findById(@Param('dfctId') dfctId: number) {
  //   return this.service.findById(dfctId);
  // }
  // @Auth('admin') // ⛔ juga hanya admin yang bisa create
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: MasterDefectCreateDto) {
    return this.service.create(dto);
  }
}

