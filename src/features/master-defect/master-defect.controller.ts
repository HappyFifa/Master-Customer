// File : master-defect.controller.ts
import { Controller, Get } from '@nestjs/common';
import { MasterDefectService } from './master-defect.service';

@Controller('master-defect')
export class MasterDefectController {
  constructor(private readonly service: MasterDefectService) {}

  @Get()
  async paging() {
    const page = parseInt(String(2)) || 2; // Default to page 1
    const limit = parseInt(String(10), 10) || 10; // Default
    return this.service.paging(page, limit);
  }
}
