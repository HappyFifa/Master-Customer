import { PrismaWhereUtil } from './prisma-where.util';
import { SearchDto } from '../domain/DataTransferObject';

describe('PrismaWhereUtil', () => {
  describe('buildWhere', () => {
    it('should handle contains operator', () => {
      const filters: SearchDto[] = [
        {
          field: 'name',
          operator: 'contains',
          value: 'test',
          type: 'string'
        }
      ];

      const result = PrismaWhereUtil.buildWhere(filters);

      expect(result).toEqual({
        name: {
          contains: 'test',
          mode: 'insensitive'
        }
      });
    });

    it('should handle equals operator', () => {
      const filters: SearchDto[] = [
        {
          field: 'status',
          operator: 'equals',
          value: 'active',
          type: 'string'
        }
      ];

      const result = PrismaWhereUtil.buildWhere(filters);

      expect(result).toEqual({
        status: 'active'
      });
    });

    it('should handle between operator for dates', () => {
      const filters: SearchDto[] = [
        {
          field: 'createdAt',
          operator: 'between',
          value: ['2023-01-01', '2023-12-31'],
          type: 'date'
        }
      ];

      const result = PrismaWhereUtil.buildWhere(filters);

      expect(result).toEqual({
        createdAt: {
          gte: new Date('2023-01-01'),
          lte: new Date('2023-12-31')
        }
      });
    });

    it('should handle between operator for numbers', () => {
      const filters: SearchDto[] = [
        {
          field: 'price',
          operator: 'between',
          value: [100, 500],
          type: 'number'
        }
      ];

      const result = PrismaWhereUtil.buildWhere(filters);

      expect(result).toEqual({
        price: {
          gte: 100,
          lte: 500
        }
      });
    });

    it('should handle today operator', () => {
      const filters: SearchDto[] = [
        {
          field: 'createdAt',
          operator: 'today',
          value: null,
          type: 'date'
        }
      ];

      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(today.getDate() + 1);

      const result = PrismaWhereUtil.buildWhere(filters);

      expect(result).toEqual({
        createdAt: {
          gte: today,
          lt: tomorrow
        }
      });
    });

    it('should handle yesterday operator', () => {
      const filters: SearchDto[] = [
        {
          field: 'createdAt',
          operator: 'yesterday',
          value: null,
          type: 'date'
        }
      ];

      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      yesterday.setHours(0, 0, 0, 0);
      const nextDay = new Date(yesterday);
      nextDay.setDate(yesterday.getDate() + 1);

      const result = PrismaWhereUtil.buildWhere(filters);

      expect(result).toEqual({
        createdAt: {
          gte: yesterday,
          lt: nextDay
        }
      });
    });

    it('should handle comparison operators', () => {
      const filters: SearchDto[] = [
        {
          field: 'age',
          operator: 'gt',
          value: 18,
          type: 'number'
        },
        {
          field: 'score',
          operator: 'gte',
          value: 80,
          type: 'number'
        },
        {
          field: 'height',
          operator: 'lt',
          value: 200,
          type: 'number'
        },
        {
          field: 'weight',
          operator: 'lte',
          value: 100,
          type: 'number'
        }
      ];

      const result = PrismaWhereUtil.buildWhere(filters);

      expect(result).toEqual({
        age: { gt: 18 },
        score: { gte: 80 },
        height: { lt: 200 },
        weight: { lte: 100 }
      });
    });

    it('should handle in and notIn operators', () => {
      const filters: SearchDto[] = [
        {
          field: 'category',
          operator: 'in',
          value: ['electronics', 'books'],
          type: 'string'
        },
        {
          field: 'status',
          operator: 'notIn',
          value: ['deleted', 'archived'],
          type: 'string'
        }
      ];

      const result = PrismaWhereUtil.buildWhere(filters);

      expect(result).toEqual({
        category: { in: ['electronics', 'books'] },
        status: { notIn: ['deleted', 'archived'] }
      });
    });

    it('should handle string value with key:value format', () => {
      const filters: SearchDto[] = [
        {
          field: 'name',
          operator: 'contains',
          value: 'key : actual value',
          type: 'string'
        }
      ];

      const result = PrismaWhereUtil.buildWhere(filters);

      expect(result).toEqual({
        name: {
          contains: 'actual value',
          mode: 'insensitive'
        }
      });
    });

    it('should skip filters with null or undefined values', () => {
      const filters: SearchDto[] = [
        {
          field: 'name',
          operator: 'contains',
          value: null,
          type: 'string'
        },
        {
          field: 'status',
          operator: 'equals',
          value: undefined,
          type: 'string'
        },
        {
          field: 'active',
          operator: 'equals',
          value: true,
          type: 'boolean'
        }
      ];

      const result = PrismaWhereUtil.buildWhere(filters);

      expect(result).toEqual({
        active: true
      });
    });

    it('should handle multiple filters', () => {
      const filters: SearchDto[] = [
        {
          field: 'name',
          operator: 'contains',
          value: 'test',
          type: 'string'
        },
        {
          field: 'status',
          operator: 'equals',
          value: 'active',
          type: 'string'
        },
        {
          field: 'age',
          operator: 'gte',
          value: 18,
          type: 'number'
        }
      ];

      const result = PrismaWhereUtil.buildWhere(filters);

      expect(result).toEqual({
        name: {
          contains: 'test',
          mode: 'insensitive'
        },
        status: 'active',
        age: { gte: 18 }
      });
    });
  });

  describe('buildWhereWithRelations', () => {
    it('should handle normal fields and relation fields separately', () => {
      const filters: SearchDto[] = [
        {
          field: 'name',
          operator: 'contains',
          value: 'test',
          type: 'string'
        },
        {
          field: 'user.email',
          operator: 'contains',
          value: 'example.com',
          type: 'string'
        },
        {
          field: 'status',
          operator: 'equals',
          value: 'active',
          type: 'string'
        }
      ];

      const relationMappings = {
        'user.email': { relation: 'user', field: 'email' }
      };

      const result = PrismaWhereUtil.buildWhereWithRelations(filters, relationMappings);

      expect(result).toEqual({
        name: {
          contains: 'test',
          mode: 'insensitive'
        },
        status: 'active',
        user: {
          email: {
            contains: 'example.com',
            mode: 'insensitive'
          }
        }
      });
    });

    it('should handle multiple filters for same relation', () => {
      const filters: SearchDto[] = [
        {
          field: 'user.name',
          operator: 'contains',
          value: 'john',
          type: 'string'
        },
        {
          field: 'user.email',
          operator: 'contains',
          value: 'example.com',
          type: 'string'
        }
      ];

      const relationMappings = {
        'user.name': { relation: 'user', field: 'name' },
        'user.email': { relation: 'user', field: 'email' }
      };

      const result = PrismaWhereUtil.buildWhereWithRelations(filters, relationMappings);

      expect(result).toEqual({
        user: {
          name: {
            contains: 'john',
            mode: 'insensitive'
          },
          email: {
            contains: 'example.com',
            mode: 'insensitive'
          }
        }
      });
    });
  });
});
