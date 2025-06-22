// domain/repository/MasterDefectRepository.ts
import { Injectable } from '@nestjs/common';
import { IMasterDefectRepository } from './IMasterDefectRepository';

@Injectable()
export class MasterDefectRepository implements IMasterDefectRepository {
  async paging(): Promise<any> {
    return [{ id: 1, name: 'Defect A' }];
  }
}
