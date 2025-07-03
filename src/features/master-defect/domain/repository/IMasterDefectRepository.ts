// File : src/features/master-defect/domain/repository/IMasterDefectRepository.ts

import { PagingDataResponse } from 'src/core/domain/DataTransferObject';
import { MasterDefectEntity as Entity } from '../entity/MasterDefectEntity';
import { MasterDefectFindDto } from '../../presentation/dto/MasterDefectFindDto';

export abstract class IMasterDefectRepository {
  /**
   * Ambil semua data MasterDefect
   */
  abstract findAll(page, limit): Promise<PagingDataResponse<Entity>> ;

  /**
   * Ambil data MasterDefect by DFCT_ID
   * @param dfctId 
   */
  abstract findById(req:MasterDefectFindDto): Promise<Entity>;

  /**
   * Buat data MasterDefect baru
   * @param data 
   */
  abstract create(data: Partial<Entity>): Promise<void>;

  /**
   * Update data MasterDefect by DFCT_ID
   * @param dfctId 
   * @param data 
   */
  abstract update(rowguid: string, data: Partial<Entity>): Promise<void>;

  /**
   * Hapus data MasterDefect by DFCT_ID
   * @param dfctId 
   */
  abstract delete(dowguid: string): Promise<void>;
}
