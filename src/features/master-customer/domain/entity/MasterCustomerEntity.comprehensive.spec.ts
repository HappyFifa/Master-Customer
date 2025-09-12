/* eslint-disable @typescript-eslint/no-explicit-any */

import { CustomerEntity } from './MasterCustomerEntity';

describe('CustomerEntity - Comprehensive Tests', () => {
  const mockData = {
    customerId: 'TEST001',
    companyId: 'COMP001',
    customerNm: 'Test Customer',
    createdBy: 'creator',
    createdDt: new Date('2023-01-01'),
    changedBy: 'modifier',
    changedDt: new Date('2023-01-02'),
  };

  describe('Constructor', () => {
    it('should create CustomerEntity with all parameters', () => {
      const entity = new CustomerEntity(
        mockData.customerId,
        mockData.companyId,
        mockData.customerNm,
        mockData.createdBy,
        mockData.createdDt,
        mockData.changedBy,
        mockData.changedDt,
      );

      expect(entity.customerId).toBe(mockData.customerId);
      expect(entity.companyId).toBe(mockData.companyId);
      expect(entity.customerNm).toBe(mockData.customerNm);
      expect(entity.createdBy).toBe(mockData.createdBy);
      expect(entity.createdDt).toEqual(mockData.createdDt);
      expect(entity.changedBy).toBe(mockData.changedBy);
      expect(entity.changedDt).toEqual(mockData.changedDt);
    });

    it('should create CustomerEntity with special characters in ID', () => {
      const specialId = 'SPEC-001@#$%^&*()';
      const entity = new CustomerEntity(
        specialId,
        mockData.companyId,
        mockData.customerNm,
        mockData.createdBy,
        mockData.createdDt,
        mockData.changedBy,
        mockData.changedDt,
      );

      expect(entity.customerId).toBe(specialId);
    });

    it('should create CustomerEntity with numeric ID', () => {
      const numericId = '123456789';
      const entity = new CustomerEntity(
        numericId,
        mockData.companyId,
        mockData.customerNm,
        mockData.createdBy,
        mockData.createdDt,
        mockData.changedBy,
        mockData.changedDt,
      );

      expect(entity.customerId).toBe(numericId);
    });

    it('should create CustomerEntity with very long customer ID', () => {
      const longId = 'A'.repeat(1000);
      const entity = new CustomerEntity(
        longId,
        mockData.companyId,
        mockData.customerNm,
        mockData.createdBy,
        mockData.createdDt,
        mockData.changedBy,
        mockData.changedDt,
      );

      expect(entity.customerId).toBe(longId);
      expect(entity.customerId.length).toBe(1000);
    });

    it('should create CustomerEntity with Unicode characters in name', () => {
      const unicodeName = 'Müller & Søn Åpfel 中文 العربية 🚀😀🎉';
      const entity = new CustomerEntity(
        mockData.customerId,
        mockData.companyId,
        unicodeName,
        mockData.createdBy,
        mockData.createdDt,
        mockData.changedBy,
        mockData.changedDt,
      );

      expect(entity.customerNm).toBe(unicodeName);
    });

    it('should create CustomerEntity with emoji characters', () => {
      const emojiName = 'Customer 🚀😀🎉 with emojis';
      const entity = new CustomerEntity(
        mockData.customerId,
        mockData.companyId,
        emojiName,
        mockData.createdBy,
        mockData.createdDt,
        mockData.changedBy,
        mockData.changedDt,
      );

      expect(entity.customerNm).toBe(emojiName);
    });

    it('should create CustomerEntity with very long customer name', () => {
      const longName = 'A'.repeat(5000);
      const entity = new CustomerEntity(
        mockData.customerId,
        mockData.companyId,
        longName,
        mockData.createdBy,
        mockData.createdDt,
        mockData.changedBy,
        mockData.changedDt,
      );

      expect(entity.customerNm).toBe(longName);
      expect(entity.customerNm.length).toBe(5000);
    });

    it('should create CustomerEntity with whitespace in fields', () => {
      const spacedId = '  SPACE001  ';
      const spacedCompany = '  COMP001  ';
      const spacedName = '  Spaced Customer  ';
      const spacedCreator = '  creator  ';
      const spacedChanger = '  modifier  ';

      const entity = new CustomerEntity(
        spacedId,
        spacedCompany,
        spacedName,
        spacedCreator,
        mockData.createdDt,
        spacedChanger,
        mockData.changedDt,
      );

      expect(entity.customerId).toBe(spacedId);
      expect(entity.companyId).toBe(spacedCompany);
      expect(entity.customerNm).toBe(spacedName);
      expect(entity.createdBy).toBe(spacedCreator);
      expect(entity.changedBy).toBe(spacedChanger);
    });

    it('should create CustomerEntity with quote characters', () => {
      const quoteId = 'QUOTE"001';
      const quoteCompany = "COMP'001";
      const quoteName = `Customer "with" 'quotes'`;

      const entity = new CustomerEntity(
        quoteId,
        quoteCompany,
        quoteName,
        mockData.createdBy,
        mockData.createdDt,
        mockData.changedBy,
        mockData.changedDt,
      );

      expect(entity.customerId).toBe(quoteId);
      expect(entity.companyId).toBe(quoteCompany);
      expect(entity.customerNm).toBe(quoteName);
    });

    it('should create CustomerEntity with escape characters', () => {
      const escapeId = 'ESC\\001\\t\\n';
      const escapeName = 'Customer\\tName\\n';

      const entity = new CustomerEntity(
        escapeId,
        mockData.companyId,
        escapeName,
        mockData.createdBy,
        mockData.createdDt,
        mockData.changedBy,
        mockData.changedDt,
      );

      expect(entity.customerId).toBe(escapeId);
      expect(entity.customerNm).toBe(escapeName);
    });

    it('should create CustomerEntity with control characters', () => {
      const controlId = 'CTRL\x00\x01\x02';
      const controlName = 'Customer\x03\x04Name';

      const entity = new CustomerEntity(
        controlId,
        mockData.companyId,
        controlName,
        mockData.createdBy,
        mockData.createdDt,
        mockData.changedBy,
        mockData.changedDt,
      );

      expect(entity.customerId).toBe(controlId);
      expect(entity.customerNm).toBe(controlName);
    });

    it('should create CustomerEntity with null-like string values', () => {
      const entity = new CustomerEntity(
        'null',
        'undefined',
        'NULL',
        'null',
        mockData.createdDt,
        'undefined',
        mockData.changedDt,
      );

      expect(entity.customerId).toBe('null');
      expect(entity.companyId).toBe('undefined');
      expect(entity.customerNm).toBe('NULL');
      expect(entity.createdBy).toBe('null');
      expect(entity.changedBy).toBe('undefined');
    });

    it('should create CustomerEntity with SQL injection-like strings', () => {
      const sqlId = "'; DROP TABLE customers; --";
      const sqlCompany = "COMP001'; DELETE FROM companies; --";
      const sqlName = '<script>alert("xss")</script>';

      const entity = new CustomerEntity(
        sqlId,
        sqlCompany,
        sqlName,
        mockData.createdBy,
        mockData.createdDt,
        mockData.changedBy,
        mockData.changedDt,
      );

      expect(entity.customerId).toBe(sqlId);
      expect(entity.companyId).toBe(sqlCompany);
      expect(entity.customerNm).toBe(sqlName);
    });

    it('should create CustomerEntity with minimal single character values', () => {
      const entity = new CustomerEntity(
        'A',
        'B',
        'C',
        'D',
        mockData.createdDt,
        'E',
        mockData.changedDt,
      );

      expect(entity.customerId).toBe('A');
      expect(entity.companyId).toBe('B');
      expect(entity.customerNm).toBe('C');
      expect(entity.createdBy).toBe('D');
      expect(entity.changedBy).toBe('E');
    });

    it('should create CustomerEntity with mixed case values', () => {
      const entity = new CustomerEntity(
        'MiXeD001',
        'CoMpAnY001',
        'MiXeD CaSeD Customer',
        'CrEaToR',
        mockData.createdDt,
        'MoDiFiEr',
        mockData.changedDt,
      );

      expect(entity.customerId).toBe('MiXeD001');
      expect(entity.companyId).toBe('CoMpAnY001');
      expect(entity.customerNm).toBe('MiXeD CaSeD Customer');
      expect(entity.createdBy).toBe('CrEaToR');
      expect(entity.changedBy).toBe('MoDiFiEr');
    });

    it('should handle extreme date values', () => {
      const veryOldDate = new Date('1900-01-01');
      const veryFutureDate = new Date('2100-12-31');

      const entity = new CustomerEntity(
        mockData.customerId,
        mockData.companyId,
        mockData.customerNm,
        mockData.createdBy,
        veryOldDate,
        mockData.changedBy,
        veryFutureDate,
      );

      expect(entity.createdDt).toEqual(veryOldDate);
      expect(entity.changedDt).toEqual(veryFutureDate);
    });

    it('should handle leap year dates', () => {
      const leapYearDate = new Date('2024-02-29');

      const entity = new CustomerEntity(
        mockData.customerId,
        mockData.companyId,
        mockData.customerNm,
        mockData.createdBy,
        leapYearDate,
        mockData.changedBy,
        leapYearDate,
      );

      expect(entity.createdDt).toEqual(leapYearDate);
      expect(entity.changedDt).toEqual(leapYearDate);
    });

    it('should handle timezone-aware dates', () => {
      const timezoneDate = new Date('2023-01-01T12:00:00.000Z');

      const entity = new CustomerEntity(
        mockData.customerId,
        mockData.companyId,
        mockData.customerNm,
        mockData.createdBy,
        timezoneDate,
        mockData.changedBy,
        timezoneDate,
      );

      expect(entity.createdDt).toEqual(timezoneDate);
      expect(entity.changedDt).toEqual(timezoneDate);
    });

    it('should handle millisecond precision dates', () => {
      const preciseDate = new Date('2023-01-01T12:00:00.123Z');

      const entity = new CustomerEntity(
        mockData.customerId,
        mockData.companyId,
        mockData.customerNm,
        mockData.createdBy,
        preciseDate,
        mockData.changedBy,
        preciseDate,
      );

      expect(entity.createdDt).toEqual(preciseDate);
      expect(entity.changedDt).toEqual(preciseDate);
    });
  });

  describe('Property Access', () => {
    let entity: CustomerEntity;

    beforeEach(() => {
      entity = new CustomerEntity(
        mockData.customerId,
        mockData.companyId,
        mockData.customerNm,
        mockData.createdBy,
        mockData.createdDt,
        mockData.changedBy,
        mockData.changedDt,
      );
    });

    it('should allow reading all properties', () => {
      expect(entity.customerId).toBeDefined();
      expect(entity.companyId).toBeDefined();
      expect(entity.customerNm).toBeDefined();
      expect(entity.createdBy).toBeDefined();
      expect(entity.createdDt).toBeDefined();
      expect(entity.changedBy).toBeDefined();
      expect(entity.changedDt).toBeDefined();
    });

    it('should return correct types for all properties', () => {
      expect(typeof entity.customerId).toBe('string');
      expect(typeof entity.companyId).toBe('string');
      expect(typeof entity.customerNm).toBe('string');
      expect(typeof entity.createdBy).toBe('string');
      expect(entity.createdDt).toBeInstanceOf(Date);
      expect(typeof entity.changedBy).toBe('string');
      expect(entity.changedDt).toBeInstanceOf(Date);
    });

    it('should maintain data integrity after creation', () => {
      expect(entity.customerId).toBe(mockData.customerId);
      expect(entity.companyId).toBe(mockData.companyId);
      expect(entity.customerNm).toBe(mockData.customerNm);
      expect(entity.createdBy).toBe(mockData.createdBy);
      expect(entity.createdDt).toEqual(mockData.createdDt);
      expect(entity.changedBy).toBe(mockData.changedBy);
      expect(entity.changedDt).toEqual(mockData.changedDt);
    });
  });

  describe('Object Equality and Comparison', () => {
    it('should create different instances with same data', () => {
      const entity1 = new CustomerEntity(
        mockData.customerId,
        mockData.companyId,
        mockData.customerNm,
        mockData.createdBy,
        mockData.createdDt,
        mockData.changedBy,
        mockData.changedDt,
      );

      const entity2 = new CustomerEntity(
        mockData.customerId,
        mockData.companyId,
        mockData.customerNm,
        mockData.createdBy,
        mockData.createdDt,
        mockData.changedBy,
        mockData.changedDt,
      );

      expect(entity1).not.toBe(entity2); // Different references
      expect(entity1.customerId).toBe(entity2.customerId); // Same data
    });

    it('should differentiate entities with different customer IDs', () => {
      const entity1 = new CustomerEntity(
        'ID001',
        mockData.companyId,
        mockData.customerNm,
        mockData.createdBy,
        mockData.createdDt,
        mockData.changedBy,
        mockData.changedDt,
      );

      const entity2 = new CustomerEntity(
        'ID002',
        mockData.companyId,
        mockData.customerNm,
        mockData.createdBy,
        mockData.createdDt,
        mockData.changedBy,
        mockData.changedDt,
      );

      expect(entity1.customerId).not.toBe(entity2.customerId);
    });

    it('should handle entities with same ID but different other fields', () => {
      const entity1 = new CustomerEntity(
        mockData.customerId,
        'COMP001',
        'Customer 1',
        mockData.createdBy,
        mockData.createdDt,
        mockData.changedBy,
        mockData.changedDt,
      );

      const entity2 = new CustomerEntity(
        mockData.customerId,
        'COMP002',
        'Customer 2',
        mockData.createdBy,
        mockData.createdDt,
        mockData.changedBy,
        mockData.changedDt,
      );

      expect(entity1.customerId).toBe(entity2.customerId);
      expect(entity1.companyId).not.toBe(entity2.companyId);
      expect(entity1.customerNm).not.toBe(entity2.customerNm);
    });
  });

  describe('Serialization and JSON', () => {
    let entity: CustomerEntity;

    beforeEach(() => {
      entity = new CustomerEntity(
        mockData.customerId,
        mockData.companyId,
        mockData.customerNm,
        mockData.createdBy,
        mockData.createdDt,
        mockData.changedBy,
        mockData.changedDt,
      );
    });

    it('should be serializable to JSON', () => {
      const jsonString = JSON.stringify(entity);
      expect(jsonString).toBeDefined();
      expect(typeof jsonString).toBe('string');
    });

    it('should preserve data when serialized and parsed', () => {
      const jsonString = JSON.stringify(entity);
      const parsed = JSON.parse(jsonString);

      expect(parsed.customerId).toBe(entity.customerId);
      expect(parsed.companyId).toBe(entity.companyId);
      expect(parsed.customerNm).toBe(entity.customerNm);
      expect(parsed.createdBy).toBe(entity.createdBy);
      expect(parsed.changedBy).toBe(entity.changedBy);
      // Note: Dates will be strings after JSON parsing
      expect(parsed.createdDt).toBe(entity.createdDt.toISOString());
      expect(parsed.changedDt).toBe(entity.changedDt.toISOString());
    });

    it('should handle JSON serialization of special characters', () => {
      const specialEntity = new CustomerEntity(
        'SPEC-001@#',
        'COMP-001@#',
        'Müller & Søn "quotes" \'apostrophes\'',
        mockData.createdBy,
        mockData.createdDt,
        mockData.changedBy,
        mockData.changedDt,
      );

      const jsonString = JSON.stringify(specialEntity);
      const parsed = JSON.parse(jsonString);

      expect(parsed.customerId).toBe(specialEntity.customerId);
      expect(parsed.companyId).toBe(specialEntity.companyId);
      expect(parsed.customerNm).toBe(specialEntity.customerNm);
    });

    it('should handle JSON serialization of emoji characters', () => {
      const emojiEntity = new CustomerEntity(
        mockData.customerId,
        mockData.companyId,
        'Customer 🚀😀🎉',
        mockData.createdBy,
        mockData.createdDt,
        mockData.changedBy,
        mockData.changedDt,
      );

      const jsonString = JSON.stringify(emojiEntity);
      const parsed = JSON.parse(jsonString);

      expect(parsed.customerNm).toBe('Customer 🚀😀🎉');
    });
  });

  describe('Memory and Performance', () => {
    it('should handle creation of multiple entities efficiently', () => {
      const entities: CustomerEntity[] = [];
      const startTime = Date.now();

      for (let i = 0; i < 1000; i++) {
        entities.push(
          new CustomerEntity(
            `ID${i.toString().padStart(6, '0')}`,
            `COMP${i % 100}`,
            `Customer ${i}`,
            'creator',
            new Date(),
            'modifier',
            new Date(),
          ),
        );
      }

      const endTime = Date.now();
      const duration = endTime - startTime;

      expect(entities).toHaveLength(1000);
      expect(duration).toBeLessThan(1000); // Should complete within 1 second
    });

    it('should handle large string values without memory issues', () => {
      const largeString = 'A'.repeat(100000); // 100KB string

      const entity = new CustomerEntity(
        'LARGE001',
        mockData.companyId,
        largeString,
        mockData.createdBy,
        mockData.createdDt,
        mockData.changedBy,
        mockData.changedDt,
      );

      expect(entity.customerNm).toBe(largeString);
      expect(entity.customerNm.length).toBe(100000);
    });

    it('should maintain performance with complex Unicode strings', () => {
      const complexUnicode = '🌟'.repeat(1000) + 'اختبار'.repeat(1000) + '测试'.repeat(1000);

      const entity = new CustomerEntity(
        mockData.customerId,
        mockData.companyId,
        complexUnicode,
        mockData.createdBy,
        mockData.createdDt,
        mockData.changedBy,
        mockData.changedDt,
      );

      expect(entity.customerNm).toBe(complexUnicode);
    });
  });

  describe('Edge Cases and Boundary Conditions', () => {
    it('should handle entities created at exact same timestamp', () => {
      const exactTime = new Date('2023-01-01T12:00:00.000Z');

      const entity1 = new CustomerEntity(
        'TIME001',
        mockData.companyId,
        mockData.customerNm,
        mockData.createdBy,
        exactTime,
        mockData.changedBy,
        exactTime,
      );

      const entity2 = new CustomerEntity(
        'TIME002',
        mockData.companyId,
        mockData.customerNm,
        mockData.createdBy,
        exactTime,
        mockData.changedBy,
        exactTime,
      );

      expect(entity1.createdDt.getTime()).toBe(entity2.createdDt.getTime());
      expect(entity1.changedDt.getTime()).toBe(entity2.changedDt.getTime());
    });

    it('should handle creation with changed date before created date', () => {
      const laterDate = new Date('2023-01-02');
      const earlierDate = new Date('2023-01-01');

      const entity = new CustomerEntity(
        mockData.customerId,
        mockData.companyId,
        mockData.customerNm,
        mockData.createdBy,
        laterDate,
        mockData.changedBy,
        earlierDate,
      );

      expect(entity.createdDt).toEqual(laterDate);
      expect(entity.changedDt).toEqual(earlierDate);
    });

    it('should handle various date formats correctly', () => {
      const isoDate = new Date('2023-01-01T12:00:00.000Z');
      const localDate = new Date(2023, 0, 1, 12, 0, 0, 0); // Month is 0-indexed

      const entity1 = new CustomerEntity(
        'ISO001',
        mockData.companyId,
        mockData.customerNm,
        mockData.createdBy,
        isoDate,
        mockData.changedBy,
        isoDate,
      );

      const entity2 = new CustomerEntity(
        'LOCAL001',
        mockData.companyId,
        mockData.customerNm,
        mockData.createdBy,
        localDate,
        mockData.changedBy,
        localDate,
      );

      expect(entity1.createdDt).toBeInstanceOf(Date);
      expect(entity2.createdDt).toBeInstanceOf(Date);
    });

    it('should handle entity creation with same references to date objects', () => {
      const sharedDate = new Date('2023-01-01');

      const entity = new CustomerEntity(
        mockData.customerId,
        mockData.companyId,
        mockData.customerNm,
        mockData.createdBy,
        sharedDate,
        mockData.changedBy,
        sharedDate,
      );

      expect(entity.createdDt).toEqual(sharedDate);
      expect(entity.changedDt).toEqual(sharedDate);
    });

    it('should handle creation with very similar but different string values', () => {
      const entity1 = new CustomerEntity(
        'SIMILAR001',
        mockData.companyId,
        'Customer Name',
        mockData.createdBy,
        mockData.createdDt,
        mockData.changedBy,
        mockData.changedDt,
      );

      const entity2 = new CustomerEntity(
        'SIMILAR002',
        mockData.companyId,
        'Customer Name ', // Note trailing space
        mockData.createdBy,
        mockData.createdDt,
        mockData.changedBy,
        mockData.changedDt,
      );

      expect(entity1.customerNm).not.toBe(entity2.customerNm);
      expect(entity1.customerNm.length).toBe(13);
      expect(entity2.customerNm.length).toBe(14);
    });
  });
});
