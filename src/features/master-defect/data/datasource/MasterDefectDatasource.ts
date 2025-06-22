// data/datasource/MasterDefectDatasource.ts
import { Injectable } from '@nestjs/common';

@Injectable()
export class MasterDefectDatasource {
  async fetch() {
    return [{ id: 1, name: 'From Datasource' }];
  }
}
