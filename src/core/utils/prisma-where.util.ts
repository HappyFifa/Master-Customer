import { SearchDto } from '@/core/domain/DataTransferObject';

/**
 * Kelas utilitas untuk membangun objek query 'where' Prisma
 * berdasarkan filter yang fleksibel dari SearchDto.
 */
export class PrismaWhereUtil {
  /**
   * Mengubah SearchDto atau array SearchDto menjadi objek 'where' Prisma.
   * Mendukung berbagai operator: contains, between, today, yesterday, equals, startsWith, endsWith, gt, gte, lt, lte, in, notIn, not.
   *
   * @param filters - SearchDto tunggal, array SearchDto, atau string JSON filter.
   * @returns Objek 'where' yang kompatibel dengan Prisma.
   *
   * Contoh penggunaan:
   * ```
   * const where = PrismaWhereUtil.buildWhere([
   *   { field: 'nama', type: 'string', operator: 'contains', value: 'Budi' },
   *   { field: 'createdAt', type: 'date', operator: 'today' }
   * ]);
   * ```
   */
  static buildWhere(filters: SearchDto | SearchDto[] | string): any {
    let myFilters: SearchDto[] = [];
    // Normalisasi filter menjadi array SearchDto
    if (typeof filters === 'string') {
      const parsed = JSON.parse(filters);
      myFilters = Array.isArray(parsed) ? parsed : [parsed];
    } else if (Array.isArray(filters)) {
      myFilters = filters;
    } else if (typeof filters === 'object') {
      myFilters = [filters];
    }

    // Filter hanya objek yang valid
    myFilters = myFilters.filter(
      (f): f is SearchDto =>
        !!f &&
        typeof f === 'object' &&
        'field' in f &&
        'type' in f &&
        'operator' in f,
    );

    const where: any = {};
    for (const filter of myFilters) {
      const { field, type, operator, value } = filter;
      // Lewati filter dengan value kosong kecuali operator tanggal
      if (
        !['today', 'yesterday'].includes(operator) &&
        (value === undefined || value === null)
      )
        continue;

      let actualValue = value;
      // Jika tipe string dan format "label : value", ambil hanya value
      if (
        type === 'string' &&
        typeof value === 'string' &&
        value.includes(' : ')
      ) {
        actualValue = value.split(' : ').slice(1).join(' : ').trim();
      }

      // Mapping operator ke query Prisma
      switch (operator) {
        case 'contains':
          where[field] = { contains: actualValue, mode: 'insensitive' };
          break;
        case 'between':
          if (Array.isArray(actualValue) && actualValue.length >= 2) {
            where[field] =
              type === 'date'
                ? {
                    gte: new Date(actualValue[0]),
                    lte: new Date(actualValue[1]),
                  }
                : { gte: actualValue[0], lte: actualValue[1] };
          }
          break;
        case 'today': {
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          const tomorrow = new Date(today);
          tomorrow.setDate(today.getDate() + 1);
          where[field] = { gte: today, lt: tomorrow };
          break;
        }
        case 'yesterday': {
          const yesterday = new Date();
          yesterday.setDate(yesterday.getDate() - 1);
          yesterday.setHours(0, 0, 0, 0);
          const nextDay = new Date(yesterday);
          nextDay.setDate(yesterday.getDate() + 1);
          where[field] = { gte: yesterday, lt: nextDay };
          break;
        }
        case 'equals':
          where[field] = actualValue;
          break;
        case 'startsWith':
          where[field] = { startsWith: actualValue, mode: 'insensitive' };
          break;
        case 'endsWith':
          where[field] = { endsWith: actualValue, mode: 'insensitive' };
          break;
        case 'gt':
          where[field] = { gt: actualValue };
          break;
        case 'gte':
          where[field] = { gte: actualValue };
          break;
        case 'lt':
          where[field] = { lt: actualValue };
          break;
        case 'lte':
          where[field] = { lte: actualValue };
          break;
        case 'in':
          if (Array.isArray(actualValue)) where[field] = { in: actualValue };
          break;
        case 'notIn':
          if (Array.isArray(actualValue)) where[field] = { notIn: actualValue };
          break;
        case 'not':
          where[field] = { not: actualValue };
          break;
      }
    }
    return where;
  }
}
