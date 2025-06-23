// File : src/features/master-defect/domain/repository/IMasterDefectRepository.ts

import { PagingDataResponse } from 'src/core/domain/DataTransferObject';
import { MasterDefectEntity as Entity } from '../entity/MasterDefectEntity';

export abstract class IMasterDefectRepository {
  /**
   * Ambil semua data MasterDefect
   */
  abstract findAll(page, limit): Promise<PagingDataResponse<Entity>> ;

  /**
   * Ambil data MasterDefect by DFCT_ID
   * @param dfctId 
   */
  abstract findById(dfctId: number): Promise<Entity>;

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
  abstract update(dfctId: number, data: Partial<Entity>): Promise<void>;

  /**
   * Hapus data MasterDefect by DFCT_ID
   * @param dfctId 
   */
  abstract delete(dfctId: number): Promise<void>;
}
