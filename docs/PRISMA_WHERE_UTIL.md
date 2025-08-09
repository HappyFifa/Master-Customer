# PrismaWhereUtil

Utility class untuk membangun kondisi WHERE Prisma dari filter search yang generic dan reusable.

## Features

- ✅ Mendukung berbagai operator: `contains`, `equals`, `between`, `gt`, `gte`, `lt`, `lte`, `in`, `notIn`, `not`, `startsWith`, `endsWith`, `today`, `yesterday`
- ✅ Mendukung berbagai tipe data: `string`, `number`, `date`, `boolean`
- ✅ Case insensitive untuk string operations
- ✅ Automatic date handling untuk operator `today` dan `yesterday`
- ✅ Dukungan untuk relasi/nested fields
- ✅ Validasi dan skip untuk nilai null/undefined
- ✅ Parsing format "key : value" untuk string

## Basic Usage

### 1. Simple Filter

```typescript
import { PrismaWhereUtil } from 'src/core/utils/prisma-where.util';
import { SearchDto } from 'src/core/domain/DataTransferObject';

// Dalam PagingUsecase
async execute(filters: PagingRequestDto): Promise<PagingDataResponse<Entity>> {
  const myFilters = Array.isArray(filters.search) ? filters.search : [];
  const prismaWhere = PrismaWhereUtil.buildWhere(myFilters);
  filters.search = prismaWhere;

  return this.repository.findAll(filters);
}
```

### 2. Filter dengan Relasi

```typescript
const filters: SearchDto[] = [
  {
    field: 'name',
    operator: 'contains',
    value: 'john',
    type: 'string'
  },
  {
    field: 'user.email', // relasi field
    operator: 'contains',
    value: 'example.com',
    type: 'string'
  }
];

const relationMappings = {
  'user.email': { relation: 'user', field: 'email' }
};

const prismaWhere = PrismaWhereUtil.buildWhereWithRelations(filters, relationMappings);
```

## Supported Operators

### String Operators
- `contains`: Menggunakan Prisma `contains` dengan mode case insensitive
- `startsWith`: Menggunakan Prisma `startsWith` dengan mode case insensitive  
- `endsWith`: Menggunakan Prisma `endsWith` dengan mode case insensitive
- `equals`: Exact match

### Comparison Operators
- `gt`: Greater than
- `gte`: Greater than or equal
- `lt`: Less than
- `lte`: Less than or equal

### Array Operators
- `in`: Value ada dalam array
- `notIn`: Value tidak ada dalam array

### Special Operators
- `between`: Untuk range values (dates/numbers)
- `today`: Filter untuk hari ini
- `yesterday`: Filter untuk kemarin
- `not`: Not equal

## Examples

### 1. Text Search
```typescript
{
  field: 'name',
  operator: 'contains',
  value: 'john',
  type: 'string'
}
// Result: { name: { contains: 'john', mode: 'insensitive' } }
```

### 2. Date Range
```typescript
{
  field: 'createdAt',
  operator: 'between',
  value: ['2023-01-01', '2023-12-31'],
  type: 'date'
}
// Result: { createdAt: { gte: Date('2023-01-01'), lte: Date('2023-12-31') } }
```

### 3. Number Range
```typescript
{
  field: 'price',
  operator: 'between',
  value: [100, 500],
  type: 'number'
}
// Result: { price: { gte: 100, lte: 500 } }
```

### 4. Today Filter
```typescript
{
  field: 'createdAt',
  operator: 'today',
  value: null,
  type: 'date'
}
// Result: { createdAt: { gte: startOfToday, lt: startOfTomorrow } }
```

### 5. Array Filter
```typescript
{
  field: 'status',
  operator: 'in',
  value: ['active', 'pending'],
  type: 'string'
}
// Result: { status: { in: ['active', 'pending'] } }
```

## Benefits

1. **Reusability**: Satu utility untuk semua feature yang butuh filtering
2. **Consistency**: Semua feature menggunakan logic filtering yang sama
3. **Maintainability**: Update logic cukup di satu tempat
4. **Type Safety**: Full TypeScript support
5. **Extensibility**: Mudah menambah operator baru
6. **Testing**: Comprehensive unit tests tersedia

## Integration dengan Template

Template `usecase-paging.hbs` sudah diupdate untuk menggunakan utility ini:

```typescript
// Auto-generated dari template
async execute(filters: PagingRequestDto): Promise<PagingDataResponse<Entity>> {
  const myFilters = Array.isArray(filters.search) ? filters.search : [];
  const prismaWhere = PrismaWhereUtil.buildWhere(myFilters);
  filters.search = prismaWhere;

  return this.repository.findAll(filters);
}
```

## Testing

Utility ini dilengkapi dengan comprehensive unit tests di `prisma-where.util.spec.ts` yang mencakup semua operator dan edge cases.

Jalankan test:
```bash
npm run test src/core/utils/prisma-where.util.spec.ts
```
