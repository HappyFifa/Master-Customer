// File : src/features/master-defect/domain/repository/MasterDefectRepository.ts

import { Injectable } from '@nestjs/common';
import { IMasterDefectRepository } from './IMasterDefectRepository';
import { MasterDefectDatasource } from '../../data/datasource/MasterDefectDatasource';
import { MasterDefectEntity as Entity} from '../entity/MasterDefectEntity';
import { PagingDataResponse } from 'src/core/domain/DataTransferObject';

@Injectable()
export class MasterDefectRepository implements IMasterDefectRepository {
  constructor(private readonly datasource: MasterDefectDatasource) {}

  // ✅ Ambil semua
  async findAll(): Promise<PagingDataResponse<Entity>> {
    return this.datasource.findAll();
  }

  // ✅ Ambil by ID
  async findById(dfctId: number): Promise<Entity> {
    return this.datasource.findById(dfctId);
  }

  // ✅ Insert
  async create(data: Entity): Promise<void> {
    return this.datasource.create(data);
  }

  // ✅ Update
  async update(dfctId: number, data: Partial<Entity>): Promise<void> {
    return this.datasource.update(dfctId, data);
  }

  // ✅ Delete
  async delete(dfctId: number): Promise<void> {
    return this.datasource.delete(dfctId);
  }
}
