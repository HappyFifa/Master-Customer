import { SearchDto } from '../domain/DataTransferObject';

/**
 * Utility class untuk membangun kondisi WHERE Prisma dari filter search
 */
export class PrismaWhereUtil {
  /**
   * Mengubah array SearchDto menjadi kondisi WHERE Prisma
   * @param filters Array filter search
   * @returns Object kondisi WHERE untuk Prisma
   */
  static buildWhere(filters: SearchDto): any {
    const where: any = {};
    let myFilters: SearchDto[] = [];
    if (typeof filters === 'string') {
      const parsed = JSON.parse(filters);
      if (Array.isArray(parsed)) {
        myFilters = parsed.map(item =>
          typeof item === 'string' ? JSON.parse(item) : item
        );
      } else {
        myFilters = [parsed];
      }
    } else if (Array.isArray(filters)) {
      myFilters = filters.map(item =>
        typeof item === 'string' ? JSON.parse(item) : item
      );
    } else if (typeof filters === 'object') {
      myFilters = [filters];
    }
    // Filter hanya object yang punya field, type, operator
    myFilters = myFilters.filter(
      (f): f is SearchDto =>
        !!f &&
        typeof f === 'object' &&
        'field' in f &&
        'type' in f &&
        'operator' in f
    );
    myFilters.forEach(filter => {
      console.log({ "type": "PrismaWhereUtil", filter })
      if (typeof filter === 'string') {
        filter = JSON.parse(filter);
        console.log({
          "xxx": filter.field
        })
      }
      // Skip filter if value is undefined or null, except for special operators that don't need values
      const specialOperators = ['today', 'yesterday'];
      if (!specialOperators.includes(filter.operator) && (filter.value === undefined || filter.value === null)) {
        return;
      }

      let actualValue = filter.value;

      // Proses value yang mengandung format "key : value" untuk string
      if (filter.type === 'string' && typeof filter.value === 'string' && filter.value.includes(' : ')) {
        const parts = filter.value.split(' : ').map(s => s.trim());
        actualValue = parts.slice(1).join(' : ');
      }

      switch (filter.operator) {
        case 'contains':
          where[filter.field] = {
            contains: actualValue,
            mode: 'insensitive' // opsional: untuk case insensitive
          };
          break;

        case 'between':
          if (Array.isArray(actualValue) && actualValue.length >= 2) {
            if (filter.type === 'date') {
              where[filter.field] = {
                gte: new Date(actualValue[0]),
                lte: new Date(actualValue[1])
              };
            } else if (filter.type === 'number') {
              where[filter.field] = {
                gte: actualValue[0],
                lte: actualValue[1]
              };
            }
          }
          break;

        case 'today':
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          const tomorrow = new Date(today);
          tomorrow.setDate(today.getDate() + 1);
          where[filter.field] = {
            gte: today,
            lt: tomorrow
          };
          break;

        case 'yesterday':
          const yesterday = new Date();
          yesterday.setDate(yesterday.getDate() - 1);
          yesterday.setHours(0, 0, 0, 0);
          const nextDay = new Date(yesterday);
          nextDay.setDate(yesterday.getDate() + 1);
          where[filter.field] = {
            gte: yesterday,
            lt: nextDay
          };
          break;

        case 'equals': // Untuk operator 'equals' atau jika tidak ada operator (langsung value)
          where[filter.field] = actualValue;
          break;

        // Tambahkan operator lain sesuai kebutuhan
        case 'startsWith':
          where[filter.field] = {
            startsWith: actualValue,
            mode: 'insensitive'
          };
          break;

        case 'endsWith':
          where[filter.field] = {
            endsWith: actualValue,
            mode: 'insensitive'
          };
          break;

        case 'gt': // Greater Than
          where[filter.field] = { gt: actualValue };
          break;

        case 'gte': // Greater Than or Equal
          where[filter.field] = { gte: actualValue };
          break;

        case 'lt': // Less Than
          where[filter.field] = { lt: actualValue };
          break;

        case 'lte': // Less Than or Equal
          where[filter.field] = { lte: actualValue };
          break;

        case 'in': // In array
          if (Array.isArray(actualValue)) {
            where[filter.field] = { in: actualValue };
          }
          break;

        case 'notIn': // Not in array
          if (Array.isArray(actualValue)) {
            where[filter.field] = { notIn: actualValue };
          }
          break;

        case 'not': // Not equal
          where[filter.field] = { not: actualValue };
          break;

        // Anda bisa menambahkan operator lain sesuai kebutuhan
      }
    });
    // console.log({
    //   "type": "prismaWhereUtil", "parse": `${JSON.stringify(where)}`
    // })
    return where;
  }

  /**
   * Membangun kondisi WHERE dengan dukungan relasi (nested fields)
   * @param filters Array filter search
   * @param relationMappings Mapping untuk field relasi, contoh: { 'user.name': { relation: 'user', field: 'name' } }
   * @returns Object kondisi WHERE untuk Prisma dengan dukungan relasi
   */
  // static buildWhereWithRelations(filters: SearchDto[], relationMappings?: Record<string, { relation: string; field: string }>): any {
  //   const where: any = {};
  //   const relationFilters: Record<string, SearchDto[]> = {};

  //   filters.forEach(filter => {
  //     // Skip filter if value is undefined or null, except for special operators that don't need values
  //     const specialOperators = ['today', 'yesterday'];
  //     if (!specialOperators.includes(filter.operator) && (filter.value === undefined || filter.value === null)) {
  //       return;
  //     }

  //     // Check if this is a relation field
  //     const relationMapping = relationMappings?.[filter.field];
  //     if (relationMapping) {
  //       if (!relationFilters[relationMapping.relation]) {
  //         relationFilters[relationMapping.relation] = [];
  //       }
  //       relationFilters[relationMapping.relation].push({
  //         ...filter,
  //         field: relationMapping.field
  //       });
  //     } else {
  //       // Process as normal field
  //       const normalFilters = [filter];
  //       const normalWhere = this.buildWhere(normalFilters);
  //       Object.assign(where, normalWhere);
  //     }
  //   });

  //   // Process relation filters
  //   Object.entries(relationFilters).forEach(([relation, relFilters]) => {
  //     where[relation] = this.buildWhere(relFilters);
  //   });

  //   return where;
  
  // }

}
