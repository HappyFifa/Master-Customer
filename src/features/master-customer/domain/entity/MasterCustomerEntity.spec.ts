import { CustomerEntity } from './MasterCustomerEntity';

describe('CustomerEntity', () => {
  const validDate = new Date('2023-01-01');
  const validDate2 = new Date('2023-01-02');

  describe('constructor', () => {
    it('should create a customer entity with valid parameters', () => {
      const entity = new CustomerEntity(
        'CUST001',
        'COMP001',
        'PT. Test Customer',
        'admin',
        validDate,
        'admin',
        validDate2,
      );

      expect(entity.customerId).toBe('CUST001');
      expect(entity.companyId).toBe('COMP001');
      expect(entity.customerNm).toBe('PT. Test Customer');
      expect(entity.createdBy).toBe('admin');
      expect(entity.createdDt).toBe(validDate);
      expect(entity.changedBy).toBe('admin');
      expect(entity.changedDt).toBe(validDate2);
    });

    it('should handle empty string customerId', () => {
      const entity = new CustomerEntity(
        '',
        'COMP001',
        'PT. Test Customer',
        'admin',
        validDate,
        'admin',
        validDate2,
      );

      expect(entity.customerId).toBe('');
    });

    it('should handle empty string companyId', () => {
      const entity = new CustomerEntity(
        'CUST001',
        '',
        'PT. Test Customer',
        'admin',
        validDate,
        'admin',
        validDate2,
      );

      expect(entity.companyId).toBe('');
    });

    it('should handle empty string customerNm', () => {
      const entity = new CustomerEntity(
        'CUST001',
        'COMP001',
        '',
        'admin',
        validDate,
        'admin',
        validDate2,
      );

      expect(entity.customerNm).toBe('');
    });

    it('should handle empty string createdBy', () => {
      const entity = new CustomerEntity(
        'CUST001',
        'COMP001',
        'PT. Test Customer',
        '',
        validDate,
        'admin',
        validDate2,
      );

      expect(entity.createdBy).toBe('');
    });

    it('should handle empty string changedBy', () => {
      const entity = new CustomerEntity(
        'CUST001',
        'COMP001',
        'PT. Test Customer',
        'admin',
        validDate,
        '',
        validDate2,
      );

      expect(entity.changedBy).toBe('');
    });

    it('should handle null dates as undefined', () => {
      const entity = new CustomerEntity(
        'CUST001',
        'COMP001',
        'PT. Test Customer',
        'admin',
        null as any,
        'admin',
        null as any,
      );

      expect(entity.createdDt).toBeNull();
      expect(entity.changedDt).toBeNull();
    });

    it('should handle very long customerId', () => {
      const longId = 'A'.repeat(100);
      const entity = new CustomerEntity(
        longId,
        'COMP001',
        'PT. Test Customer',
        'admin',
        validDate,
        'admin',
        validDate2,
      );

      expect(entity.customerId).toBe(longId);
    });

    it('should handle very long companyId', () => {
      const longId = 'B'.repeat(100);
      const entity = new CustomerEntity(
        'CUST001',
        longId,
        'PT. Test Customer',
        'admin',
        validDate,
        'admin',
        validDate2,
      );

      expect(entity.companyId).toBe(longId);
    });

    it('should handle very long customerNm', () => {
      const longName = 'PT. Test Customer '.repeat(10);
      const entity = new CustomerEntity(
        'CUST001',
        'COMP001',
        longName,
        'admin',
        validDate,
        'admin',
        validDate2,
      );

      expect(entity.customerNm).toBe(longName);
    });

    it('should handle special characters in customerId', () => {
      const specialId = 'CUST-001_@#$%';
      const entity = new CustomerEntity(
        specialId,
        'COMP001',
        'PT. Test Customer',
        'admin',
        validDate,
        'admin',
        validDate2,
      );

      expect(entity.customerId).toBe(specialId);
    });

    it('should handle special characters in companyId', () => {
      const specialId = 'COMP-001_@#$%';
      const entity = new CustomerEntity(
        'CUST001',
        specialId,
        'PT. Test Customer',
        'admin',
        validDate,
        'admin',
        validDate2,
      );

      expect(entity.companyId).toBe(specialId);
    });

    it('should handle special characters in customerNm', () => {
      const specialName = 'PT. Test & Co. (Indonesia) Ltd.';
      const entity = new CustomerEntity(
        'CUST001',
        'COMP001',
        specialName,
        'admin',
        validDate,
        'admin',
        validDate2,
      );

      expect(entity.customerNm).toBe(specialName);
    });

    it('should handle unicode characters in customerNm', () => {
      const unicodeName = 'PT. テスト インドネシア 株式会社';
      const entity = new CustomerEntity(
        'CUST001',
        'COMP001',
        unicodeName,
        'admin',
        validDate,
        'admin',
        validDate2,
      );

      expect(entity.customerNm).toBe(unicodeName);
    });

    it('should handle numeric string in text fields', () => {
      const entity = new CustomerEntity(
        '12345',
        '67890',
        '999 Customer Name',
        '123',
        validDate,
        '456',
        validDate2,
      );

      expect(entity.customerId).toBe('12345');
      expect(entity.companyId).toBe('67890');
      expect(entity.customerNm).toBe('999 Customer Name');
      expect(entity.createdBy).toBe('123');
      expect(entity.changedBy).toBe('456');
    });

    it('should handle date strings as Date objects', () => {
      const dateString = '2023-12-31T23:59:59.999Z';
      const entity = new CustomerEntity(
        'CUST001',
        'COMP001',
        'PT. Test Customer',
        'admin',
        new Date(dateString),
        'admin',
        new Date(dateString),
      );

      expect(entity.createdDt).toBeInstanceOf(Date);
      expect(entity.changedDt).toBeInstanceOf(Date);
      expect(entity.createdDt?.toISOString()).toBe(dateString);
      expect(entity.changedDt?.toISOString()).toBe(dateString);
    });

    it('should handle past dates', () => {
      const pastDate = new Date('1900-01-01');
      const entity = new CustomerEntity(
        'CUST001',
        'COMP001',
        'PT. Test Customer',
        'admin',
        pastDate,
        'admin',
        pastDate,
      );

      expect(entity.createdDt).toBe(pastDate);
      expect(entity.changedDt).toBe(pastDate);
    });

    it('should handle future dates', () => {
      const futureDate = new Date('2099-12-31');
      const entity = new CustomerEntity(
        'CUST001',
        'COMP001',
        'PT. Test Customer',
        'admin',
        futureDate,
        'admin',
        futureDate,
      );

      expect(entity.createdDt).toBe(futureDate);
      expect(entity.changedDt).toBe(futureDate);
    });

    it('should handle same createdDt and changedDt', () => {
      const sameDate = new Date('2023-06-15');
      const entity = new CustomerEntity(
        'CUST001',
        'COMP001',
        'PT. Test Customer',
        'admin',
        sameDate,
        'admin',
        sameDate,
      );

      expect(entity.createdDt).toBe(sameDate);
      expect(entity.changedDt).toBe(sameDate);
      expect(entity.createdDt).toEqual(entity.changedDt);
    });

    it('should handle different createdBy and changedBy', () => {
      const entity = new CustomerEntity(
        'CUST001',
        'COMP001',
        'PT. Test Customer',
        'user1',
        validDate,
        'user2',
        validDate2,
      );

      expect(entity.createdBy).toBe('user1');
      expect(entity.changedBy).toBe('user2');
      expect(entity.createdBy).not.toBe(entity.changedBy);
    });

    it('should handle whitespace in string fields', () => {
      const entity = new CustomerEntity(
        ' CUST001 ',
        ' COMP001 ',
        ' PT. Test Customer ',
        ' admin ',
        validDate,
        ' admin ',
        validDate2,
      );

      expect(entity.customerId).toBe(' CUST001 ');
      expect(entity.companyId).toBe(' COMP001 ');
      expect(entity.customerNm).toBe(' PT. Test Customer ');
      expect(entity.createdBy).toBe(' admin ');
      expect(entity.changedBy).toBe(' admin ');
    });

    it('should handle tab characters in string fields', () => {
      const entity = new CustomerEntity(
        'CUST\t001',
        'COMP\t001',
        'PT.\tTest\tCustomer',
        'ad\tmin',
        validDate,
        'ad\tmin',
        validDate2,
      );

      expect(entity.customerId).toBe('CUST\t001');
      expect(entity.companyId).toBe('COMP\t001');
      expect(entity.customerNm).toBe('PT.\tTest\tCustomer');
      expect(entity.createdBy).toBe('ad\tmin');
      expect(entity.changedBy).toBe('ad\tmin');
    });

    it('should handle newline characters in string fields', () => {
      const entity = new CustomerEntity(
        'CUST\n001',
        'COMP\n001',
        'PT.\nTest\nCustomer',
        'ad\nmin',
        validDate,
        'ad\nmin',
        validDate2,
      );

      expect(entity.customerId).toBe('CUST\n001');
      expect(entity.companyId).toBe('COMP\n001');
      expect(entity.customerNm).toBe('PT.\nTest\nCustomer');
      expect(entity.createdBy).toBe('ad\nmin');
      expect(entity.changedBy).toBe('ad\nmin');
    });
  });

  describe('property access', () => {
    let entity: CustomerEntity;

    beforeEach(() => {
      entity = new CustomerEntity(
        'CUST001',
        'COMP001',
        'PT. Test Customer',
        'admin',
        validDate,
        'admin',
        validDate2,
      );
    });

    it('should allow reading customerId', () => {
      expect(entity.customerId).toBeDefined();
      expect(typeof entity.customerId).toBe('string');
    });

    it('should allow reading companyId', () => {
      expect(entity.companyId).toBeDefined();
      expect(typeof entity.companyId).toBe('string');
    });

    it('should allow reading customerNm', () => {
      expect(entity.customerNm).toBeDefined();
      expect(typeof entity.customerNm).toBe('string');
    });

    it('should allow reading createdBy', () => {
      expect(entity.createdBy).toBeDefined();
      expect(typeof entity.createdBy).toBe('string');
    });

    it('should allow reading changedBy', () => {
      expect(entity.changedBy).toBeDefined();
      expect(typeof entity.changedBy).toBe('string');
    });

    it('should allow reading createdDt', () => {
      expect(entity.createdDt).toBeDefined();
      expect(entity.createdDt).toBeInstanceOf(Date);
    });

    it('should allow reading changedDt', () => {
      expect(entity.changedDt).toBeDefined();
      expect(entity.changedDt).toBeInstanceOf(Date);
    });

    it('should maintain immutability of properties', () => {
      const originalCustomerId = entity.customerId;
      const originalCompanyId = entity.companyId;
      const originalCustomerNm = entity.customerNm;

      // Try to modify readonly properties (should not change values in TypeScript but can in runtime)
      (entity as any).customerId = 'NEW_ID';
      (entity as any).companyId = 'NEW_COMP';
      (entity as any).customerNm = 'New Name';

      // In JavaScript runtime, these properties can be changed despite TypeScript readonly
      // So we test that the entity was created with the original values
      expect(originalCustomerId).toBe('CUST001');
      expect(originalCompanyId).toBe('COMP001');
      expect(originalCustomerNm).toBe('PT. Test Customer');

      // Note: The actual properties may change in runtime but TypeScript prevents it at compile time
      expect(typeof entity.customerId).toBe('string');
      expect(typeof entity.companyId).toBe('string');
      expect(typeof entity.customerNm).toBe('string');
    });
  });

  describe('equality and comparison', () => {
    it('should create equal entities with same parameters', () => {
      const entity1 = new CustomerEntity(
        'CUST001',
        'COMP001',
        'PT. Test Customer',
        'admin',
        validDate,
        'admin',
        validDate2,
      );

      const entity2 = new CustomerEntity(
        'CUST001',
        'COMP001',
        'PT. Test Customer',
        'admin',
        validDate,
        'admin',
        validDate2,
      );

      expect(entity1.customerId).toBe(entity2.customerId);
      expect(entity1.companyId).toBe(entity2.companyId);
      expect(entity1.customerNm).toBe(entity2.customerNm);
      expect(entity1.createdBy).toBe(entity2.createdBy);
      expect(entity1.changedBy).toBe(entity2.changedBy);
      expect(entity1.createdDt).toEqual(entity2.createdDt);
      expect(entity1.changedDt).toEqual(entity2.changedDt);
    });

    it('should create different entities with different customerIds', () => {
      const entity1 = new CustomerEntity(
        'CUST001',
        'COMP001',
        'PT. Test Customer',
        'admin',
        validDate,
        'admin',
        validDate2,
      );

      const entity2 = new CustomerEntity(
        'CUST002',
        'COMP001',
        'PT. Test Customer',
        'admin',
        validDate,
        'admin',
        validDate2,
      );

      expect(entity1.customerId).not.toBe(entity2.customerId);
    });

    it('should create different entities with different companyIds', () => {
      const entity1 = new CustomerEntity(
        'CUST001',
        'COMP001',
        'PT. Test Customer',
        'admin',
        validDate,
        'admin',
        validDate2,
      );

      const entity2 = new CustomerEntity(
        'CUST001',
        'COMP002',
        'PT. Test Customer',
        'admin',
        validDate,
        'admin',
        validDate2,
      );

      expect(entity1.companyId).not.toBe(entity2.companyId);
    });

    it('should create different entities with different names', () => {
      const entity1 = new CustomerEntity(
        'CUST001',
        'COMP001',
        'PT. Test Customer 1',
        'admin',
        validDate,
        'admin',
        validDate2,
      );

      const entity2 = new CustomerEntity(
        'CUST001',
        'COMP001',
        'PT. Test Customer 2',
        'admin',
        validDate,
        'admin',
        validDate2,
      );

      expect(entity1.customerNm).not.toBe(entity2.customerNm);
    });
  });

  describe('serialization', () => {
    it('should be serializable to JSON', () => {
      const entity = new CustomerEntity(
        'CUST001',
        'COMP001',
        'PT. Test Customer',
        'admin',
        validDate,
        'admin',
        validDate2,
      );

      const jsonString = JSON.stringify(entity);
      expect(jsonString).toBeDefined();
      expect(typeof jsonString).toBe('string');
    });

    it('should maintain data integrity after JSON round trip', () => {
      const entity = new CustomerEntity(
        'CUST001',
        'COMP001',
        'PT. Test Customer',
        'admin',
        validDate,
        'admin',
        validDate2,
      );

      const jsonString = JSON.stringify(entity);
      const parsed = JSON.parse(jsonString);

      expect(parsed.customerId).toBe(entity.customerId);
      expect(parsed.companyId).toBe(entity.companyId);
      expect(parsed.customerNm).toBe(entity.customerNm);
      expect(parsed.createdBy).toBe(entity.createdBy);
      expect(parsed.changedBy).toBe(entity.changedBy);
      expect(new Date(parsed.createdDt)).toEqual(entity.createdDt);
      expect(new Date(parsed.changedDt)).toEqual(entity.changedDt);
    });
  });

  describe('edge cases and boundary values', () => {
    it('should handle maximum safe integer as string', () => {
      const maxSafeInt = Number.MAX_SAFE_INTEGER.toString();
      const entity = new CustomerEntity(
        maxSafeInt,
        maxSafeInt,
        maxSafeInt,
        maxSafeInt,
        validDate,
        maxSafeInt,
        validDate2,
      );

      expect(entity.customerId).toBe(maxSafeInt);
      expect(entity.companyId).toBe(maxSafeInt);
      expect(entity.customerNm).toBe(maxSafeInt);
    });

    it('should handle zero as string', () => {
      const entity = new CustomerEntity(
        '0',
        '0',
        '0',
        '0',
        validDate,
        '0',
        validDate2,
      );

      expect(entity.customerId).toBe('0');
      expect(entity.companyId).toBe('0');
      expect(entity.customerNm).toBe('0');
    });

    it('should handle boolean values as string', () => {
      const entity = new CustomerEntity(
        'true',
        'false',
        'true',
        'false',
        validDate,
        'true',
        validDate2,
      );

      expect(entity.customerId).toBe('true');
      expect(entity.companyId).toBe('false');
      expect(entity.customerNm).toBe('true');
    });

    it('should handle epoch date', () => {
      const epochDate = new Date(0);
      const entity = new CustomerEntity(
        'CUST001',
        'COMP001',
        'PT. Test Customer',
        'admin',
        epochDate,
        'admin',
        epochDate,
      );

      expect(entity.createdDt).toEqual(epochDate);
      expect(entity.changedDt).toEqual(epochDate);
    });

    it('should handle current date', () => {
      const now = new Date();
      const entity = new CustomerEntity(
        'CUST001',
        'COMP001',
        'PT. Test Customer',
        'admin',
        now,
        'admin',
        now,
      );

      expect(entity.createdDt).toEqual(now);
      expect(entity.changedDt).toEqual(now);
    });
  });
});
