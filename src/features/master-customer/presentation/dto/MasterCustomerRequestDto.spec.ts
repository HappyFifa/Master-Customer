import { validate } from 'class-validator';
import { CustomerRequestDto } from './MasterCustomerRequestDto';

describe('CustomerRequestDto', () => {
  let dto: CustomerRequestDto;

  beforeEach(() => {
    dto = new CustomerRequestDto();
  });

  describe('constructor', () => {
    it('should create an instance', () => {
      expect(dto).toBeDefined();
      expect(dto).toBeInstanceOf(CustomerRequestDto);
    });

    it('should have undefined properties by default', () => {
      expect(dto.customerId).toBeUndefined();
      expect(dto.companyId).toBeUndefined();
      expect(dto.customerNm).toBeUndefined();
      expect(dto.createdBy).toBeUndefined();
      expect(dto.changedBy).toBeUndefined();
    });
  });

  describe('property assignment', () => {
    it('should allow setting customerId', () => {
      dto.customerId = 'CUST001';
      expect(dto.customerId).toBe('CUST001');
    });

    it('should allow setting companyId', () => {
      dto.companyId = 'COMP001';
      expect(dto.companyId).toBe('COMP001');
    });

    it('should allow setting customerNm', () => {
      dto.customerNm = 'PT. Test Customer';
      expect(dto.customerNm).toBe('PT. Test Customer');
    });

    it('should allow setting createdBy', () => {
      dto.createdBy = 'admin';
      expect(dto.createdBy).toBe('admin');
    });

    it('should allow setting changedBy', () => {
      dto.changedBy = 'admin';
      expect(dto.changedBy).toBe('admin');
    });

    it('should allow setting all properties at once', () => {
      dto.customerId = 'CUST001';
      dto.companyId = 'COMP001';
      dto.customerNm = 'PT. Test Customer';
      dto.createdBy = 'admin';
      dto.changedBy = 'admin';

      expect(dto.customerId).toBe('CUST001');
      expect(dto.companyId).toBe('COMP001');
      expect(dto.customerNm).toBe('PT. Test Customer');
      expect(dto.createdBy).toBe('admin');
      expect(dto.changedBy).toBe('admin');
    });
  });

  describe('validation', () => {
    it('should pass validation with all required fields', async () => {
      dto.customerId = 'CUST001';
      dto.companyId = 'COMP001';
      dto.customerNm = 'PT. Test Customer';
      dto.createdBy = 'admin';
      dto.changedBy = 'admin';

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should fail validation with empty strings', async () => {
      dto.customerId = '';
      dto.companyId = '';
      dto.customerNm = '';
      dto.createdBy = 'admin';
      dto.changedBy = 'admin';

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors.some((error) => error.property === 'customerId')).toBe(
        true,
      );
      expect(errors.some((error) => error.property === 'companyId')).toBe(true);
      expect(errors.some((error) => error.property === 'customerNm')).toBe(
        true,
      );
    });

    it('should pass validation with special characters', async () => {
      dto.customerId = 'CUST-001_@#$';
      dto.companyId = 'COMP-001_@#$';
      dto.customerNm = 'PT. Test & Co. (Indonesia) Ltd.';
      dto.createdBy = 'admin@test.com';
      dto.changedBy = 'admin@test.com';

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should pass validation with unicode characters', async () => {
      dto.customerId = 'テスト001';
      dto.companyId = 'カンパニー001';
      dto.customerNm = 'PT. テスト インドネシア 株式会社';
      dto.createdBy = 'テストユーザー';
      dto.changedBy = 'テストユーザー';

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should pass validation with numeric strings', async () => {
      dto.customerId = '12345';
      dto.companyId = '67890';
      dto.customerNm = '999 Customer Name';
      dto.createdBy = '123';
      dto.changedBy = '456';

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should pass validation with very long strings', async () => {
      dto.customerId = 'A'.repeat(255);
      dto.companyId = 'B'.repeat(255);
      dto.customerNm = 'C'.repeat(500);
      dto.createdBy = 'D'.repeat(100);
      dto.changedBy = 'E'.repeat(100);

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should pass validation with whitespace', async () => {
      dto.customerId = ' CUST001 ';
      dto.companyId = ' COMP001 ';
      dto.customerNm = ' PT. Test Customer ';
      dto.createdBy = ' admin ';
      dto.changedBy = ' admin ';

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should fail validation when createdBy is missing', async () => {
      dto.customerId = 'CUST001';
      dto.companyId = 'COMP001';
      dto.customerNm = 'PT. Test Customer';
      dto.changedBy = 'admin';
      // createdBy is missing

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors.some((error) => error.property === 'createdBy')).toBe(true);
    });

    it('should fail validation when changedBy is missing', async () => {
      dto.customerId = 'CUST001';
      dto.companyId = 'COMP001';
      dto.customerNm = 'PT. Test Customer';
      dto.createdBy = 'admin';
      // changedBy is missing

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors.some((error) => error.property === 'changedBy')).toBe(true);
    });

    it('should fail validation when both createdBy and changedBy are missing', async () => {
      dto.customerId = 'CUST001';
      dto.companyId = 'COMP001';
      dto.customerNm = 'PT. Test Customer';
      // createdBy and changedBy are missing

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThanOrEqual(2);
      expect(errors.some((error) => error.property === 'createdBy')).toBe(true);
      expect(errors.some((error) => error.property === 'changedBy')).toBe(true);
    });

    it('should fail validation when createdBy is empty string', async () => {
      dto.customerId = 'CUST001';
      dto.companyId = 'COMP001';
      dto.customerNm = 'PT. Test Customer';
      dto.createdBy = '';
      dto.changedBy = 'admin';

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors.some((error) => error.property === 'createdBy')).toBe(true);
    });

    it('should fail validation when changedBy is empty string', async () => {
      dto.customerId = 'CUST001';
      dto.companyId = 'COMP001';
      dto.customerNm = 'PT. Test Customer';
      dto.createdBy = 'admin';
      dto.changedBy = '';

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors.some((error) => error.property === 'changedBy')).toBe(true);
    });

    it('should pass validation when createdBy is only whitespace', async () => {
      dto.customerId = 'CUST001';
      dto.companyId = 'COMP001';
      dto.customerNm = 'PT. Test Customer';
      dto.createdBy = '   ';
      dto.changedBy = 'admin';

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should pass validation when changedBy is only whitespace', async () => {
      dto.customerId = 'CUST001';
      dto.companyId = 'COMP001';
      dto.customerNm = 'PT. Test Customer';
      dto.createdBy = 'admin';
      dto.changedBy = '   ';

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });
  });

  describe('edge cases', () => {
    it('should handle null values', () => {
      dto.customerId = null as any;
      dto.companyId = null as any;
      dto.customerNm = null as any;
      dto.createdBy = null as any;
      dto.changedBy = null as any;

      expect(dto.customerId).toBeNull();
      expect(dto.companyId).toBeNull();
      expect(dto.customerNm).toBeNull();
      expect(dto.createdBy).toBeNull();
      expect(dto.changedBy).toBeNull();
    });

    it('should handle undefined values', () => {
      dto.customerId = undefined as any;
      dto.companyId = undefined as any;
      dto.customerNm = undefined as any;
      dto.createdBy = undefined as any;
      dto.changedBy = undefined as any;

      expect(dto.customerId).toBeUndefined();
      expect(dto.companyId).toBeUndefined();
      expect(dto.customerNm).toBeUndefined();
      expect(dto.createdBy).toBeUndefined();
      expect(dto.changedBy).toBeUndefined();
    });

    it('should handle boolean values as strings', () => {
      dto.customerId = 'true' as any;
      dto.companyId = 'false' as any;
      dto.customerNm = 'null' as any;
      dto.createdBy = 'undefined' as any;
      dto.changedBy = '0' as any;

      expect(dto.customerId).toBe('true');
      expect(dto.companyId).toBe('false');
      expect(dto.customerNm).toBe('null');
      expect(dto.createdBy).toBe('undefined');
      expect(dto.changedBy).toBe('0');
    });

    it('should maintain type after assignment', () => {
      dto.customerId = 'CUST001';
      expect(typeof dto.customerId).toBe('string');

      dto.companyId = 'COMP001';
      expect(typeof dto.companyId).toBe('string');

      dto.customerNm = 'PT. Test Customer';
      expect(typeof dto.customerNm).toBe('string');

      dto.createdBy = 'admin';
      expect(typeof dto.createdBy).toBe('string');

      dto.changedBy = 'admin';
      expect(typeof dto.changedBy).toBe('string');
    });

    it('should allow reassignment of properties', () => {
      dto.customerId = 'CUST001';
      expect(dto.customerId).toBe('CUST001');

      dto.customerId = 'CUST002';
      expect(dto.customerId).toBe('CUST002');

      dto.customerId = '';
      expect(dto.customerId).toBe('');
    });

    it('should handle object stringification', () => {
      dto.customerId = 'CUST001';
      dto.companyId = 'COMP001';
      dto.customerNm = 'PT. Test Customer';
      dto.createdBy = 'admin';
      dto.changedBy = 'admin';

      const stringified = JSON.stringify(dto);
      const parsed = JSON.parse(stringified);

      expect(parsed.customerId).toBe('CUST001');
      expect(parsed.companyId).toBe('COMP001');
      expect(parsed.customerNm).toBe('PT. Test Customer');
      expect(parsed.createdBy).toBe('admin');
      expect(parsed.changedBy).toBe('admin');
    });

    it('should handle object spread operator', () => {
      dto.customerId = 'CUST001';
      dto.companyId = 'COMP001';
      dto.customerNm = 'PT. Test Customer';
      dto.createdBy = 'admin';
      dto.changedBy = 'admin';

      const spread = { ...dto };

      expect(spread.customerId).toBe('CUST001');
      expect(spread.companyId).toBe('COMP001');
      expect(spread.customerNm).toBe('PT. Test Customer');
      expect(spread.createdBy).toBe('admin');
      expect(spread.changedBy).toBe('admin');
    });

    it('should handle Object.assign', () => {
      const source = {
        customerId: 'CUST001',
        companyId: 'COMP001',
        customerNm: 'PT. Test Customer',
        createdBy: 'admin',
        changedBy: 'admin',
      };

      Object.assign(dto, source);

      expect(dto.customerId).toBe('CUST001');
      expect(dto.companyId).toBe('COMP001');
      expect(dto.customerNm).toBe('PT. Test Customer');
      expect(dto.createdBy).toBe('admin');
      expect(dto.changedBy).toBe('admin');
    });

    it('should handle property enumeration', () => {
      dto.customerId = 'CUST001';
      dto.companyId = 'COMP001';
      dto.customerNm = 'PT. Test Customer';
      dto.createdBy = 'admin';
      dto.changedBy = 'admin';

      const keys = Object.keys(dto);
      expect(keys).toContain('customerId');
      expect(keys).toContain('companyId');
      expect(keys).toContain('customerNm');
      expect(keys).toContain('createdBy');
      expect(keys).toContain('changedBy');
    });

    it('should handle property descriptor access', () => {
      dto.customerId = 'CUST001';

      const descriptor = Object.getOwnPropertyDescriptor(dto, 'customerId');
      expect(descriptor).toBeDefined();
      expect(descriptor?.value).toBe('CUST001');
      expect(descriptor?.writable).toBe(true);
      expect(descriptor?.enumerable).toBe(true);
      expect(descriptor?.configurable).toBe(true);
    });
  });

  describe('immutability tests', () => {
    it('should allow property modification', () => {
      dto.customerId = 'CUST001';
      expect(dto.customerId).toBe('CUST001');

      dto.customerId = 'MODIFIED';
      expect(dto.customerId).toBe('MODIFIED');
    });

    it('should allow deletion of properties', () => {
      dto.customerId = 'CUST001';
      expect(dto.customerId).toBe('CUST001');

      delete (dto as any).customerId;
      expect(dto.customerId).toBeUndefined();
    });

    it('should allow adding new properties', () => {
      (dto as any).newProperty = 'test';
      expect((dto as any).newProperty).toBe('test');
    });
  });

  describe('performance tests', () => {
    it('should handle rapid assignment and access', () => {
      const start = performance.now();

      for (let i = 0; i < 1000; i++) {
        dto.customerId = `CUST${i}`;
        dto.companyId = `COMP${i}`;
        dto.customerNm = `Customer ${i}`;
        dto.createdBy = `user${i}`;
        dto.changedBy = `user${i}`;

        expect(dto.customerId).toBe(`CUST${i}`);
        expect(dto.companyId).toBe(`COMP${i}`);
        expect(dto.customerNm).toBe(`Customer ${i}`);
        expect(dto.createdBy).toBe(`user${i}`);
        expect(dto.changedBy).toBe(`user${i}`);
      }

      const end = performance.now();
      expect(end - start).toBeLessThan(1000); // Should complete in less than 1 second
    });

    it('should handle large string assignments', () => {
      const largeString = 'A'.repeat(10000);

      dto.customerId = largeString;
      dto.companyId = largeString;
      dto.customerNm = largeString;
      dto.createdBy = largeString;
      dto.changedBy = largeString;

      expect(dto.customerId).toBe(largeString);
      expect(dto.companyId).toBe(largeString);
      expect(dto.customerNm).toBe(largeString);
      expect(dto.createdBy).toBe(largeString);
      expect(dto.changedBy).toBe(largeString);

      expect(dto.customerId.length).toBe(10000);
      expect(dto.companyId.length).toBe(10000);
      expect(dto.customerNm.length).toBe(10000);
      expect(dto.createdBy.length).toBe(10000);
      expect(dto.changedBy.length).toBe(10000);
    });
  });
});
