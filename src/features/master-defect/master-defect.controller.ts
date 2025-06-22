// master-defect.controller.ts
import { Controller, Get } from '@nestjs/common';
import { MasterDefectService } from './master-defect.service';

@Controller('master-defect')
export class MasterDefectController {
  constructor(private readonly service: MasterDefectService) {}

  @Get('paging')
  async paging() {
    return this.service.paging();
  }
}
