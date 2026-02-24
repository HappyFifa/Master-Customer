/**
 * Kelas utilitas untuk membangun objek 'orderBy' Prisma
 * berdasarkan array sorting yang fleksibel.
 */

import { SortDto } from '@/core/domain/DataTransferObject';
import { ConsoleLogger } from '@nestjs/common';

/**
 * Contoh penggunaan:
 * ```
 * const orderBy = PrismaOrderByUtil.buildOrderBy([
 *   { field: 'planCd', direction: 'asc' },
 *   { field: 'createdDt', direction: 'des' },
 * ]);
 * // Hasil: [{ planCd: 'asc' }, { createdDt: 'desc' }]
 * ```
 * Contoh hasil :
 * PrismaOrderByUtil.buildOrderBy([
  { field: 'planCd', direction: 'asc' },
  { field: 'createdDt', direction: 'des' },
]);
// Output: [{ planCd: 'asc' }, { createdDt: 'desc' }]
 */
export class PrismaSortUtil {
  static buildOrderBy(sorts: SortDto[] | SortDto | string): any[] {
    console.log({ layer: 'PrismaSortUtil', sorts });
    let mySorts: SortDto[] = [];
    if (typeof sorts === 'string') {
      const parsed = JSON.parse(sorts);
      mySorts = Array.isArray(parsed) ? parsed : [parsed];
    } else if (Array.isArray(sorts)) {
      mySorts = sorts;
    } else if (typeof sorts === 'object') {
      mySorts = [sorts];
    }
    console.log({ layer: 'PrismaSortUtil', mySorts });
    // Filter valid sort
    mySorts = mySorts.filter(
      (s): s is SortDto =>
        !!s && typeof s === 'object' && 'field' in s && 'direction' in s,
    );

    // Mapping ke format Prisma
    return mySorts.map(({ field, direction }) => ({
      [field]: direction === 'des' ? 'desc' : direction,
    }));
  }
}
