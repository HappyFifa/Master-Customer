// File : master-defect.controller.ts
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { MasterDefectService } from './master-defect.service';
import { ApiBearerAuth, ApiBody, ApiOperation } from '@nestjs/swagger';
import { Auth } from 'src/core/guard/composite-auth.guard';
import { MasterDefectCreateDto } from './presentation/dto/MasterDefectCreateDto';
import { MasterDefectUpdateDto } from './presentation/dto/MasterDefectUpdateDto';

@Controller('master-defect')
export class MasterDefectController {
  constructor(private readonly service: MasterDefectService) {}

  @ApiOperation({ summary: 'Get all master defects' }) // ✅
  // @ApiBearerAuth('access-token')
  // @Auth('admin') // ⛔ hanya admin yang bisa
  @Get()
  async paging(@Query('page') page = 1, @Query('limit') limit = 10) {
    return this.service.paging(Number(page), Number(limit));
  }
  // @Get(':dfctId')
  // async findById(@Param('dfctId') dfctId: number) {
  //   return this.service.findById(dfctId);
  // }
  // @Auth('admin') // ⛔ juga hanya admin yang bisa create

  @ApiOperation({ summary: 'Create a new master defect' }) // ✅
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        areaId: { type: 'number', description: 'Area ID' },
        dfctId: { type: 'number', description: 'Defect ID' },
        idfctNo: {
          type: 'number',
          description: 'Defect Number',
          nullable: true,
        },
        idfct: { type: 'string', description: 'Defect Identifier' },
      },
    },
  })
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: MasterDefectCreateDto) {
    return this.service.create(dto);
  }

  @ApiOperation({ summary: 'Update an existing master defect' }) // ✅
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        idfct: { type: 'string', description: 'Defect Identifier' },
      },
    },
  })
  @Put(':rowguid')
  @HttpCode(200)
  update(@Param('rowguid') rowguid: string, @Body() dto: MasterDefectUpdateDto) {
    return this.service.update(rowguid, dto);
  }

  @Delete(':rowguid')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a master defect by rowguid' }) // ✅
  @Auth('admin') // ⛔ hanya admin yang bisa delete
  async delete(@Param('rowguid') rowguid: string) {
    return this.service.delete(rowguid);
  }
}
