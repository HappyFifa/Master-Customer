// File : master-defect.controller.ts
import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { MasterDefectService } from './master-defect.service';
import { ApiBearerAuth, ApiBody, ApiOperation } from '@nestjs/swagger';
import { Auth } from 'src/core/guard/composite-auth.guard';
import { MasterDefectCreateDto } from './presentation/dto/MasterDefectCreateDto';

@Controller('master-defect')
export class MasterDefectController {
  constructor(private readonly service: MasterDefectService) {}

  @ApiBearerAuth('access-token')
  @Auth('admin') // ⛔ hanya admin yang bisa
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
        rowguid: { type: 'string', description: 'Row GUID' },
      },
    },
  })
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: MasterDefectCreateDto) {
    return this.service.create(dto);
  }
}
