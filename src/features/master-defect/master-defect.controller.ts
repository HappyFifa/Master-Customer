// File : master-defect.controller.ts
import { Controller, Get, UseGuards } from '@nestjs/common';
import { MasterDefectService } from './master-defect.service';
// import { JwtAuthGuard } from 'src/core/guard/jwt-auth.guard';
import { ApiBearerAuth } from '@nestjs/swagger';
import { Auth } from 'src/core/guard/composite-auth.guard';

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
}
