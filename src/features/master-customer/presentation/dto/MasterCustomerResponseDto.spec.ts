import { CustomerResponseDto } from './MasterCustomerResponseDto';
import { CustomerEntity } from '../../domain/entity/MasterCustomerEntity';
import { plainToClass } from 'class-transformer';

describe('CustomerResponseDto', () => {
  let dto: CustomerResponseDto;

  beforeEach(() => {
    dto = new CustomerResponseDto();
  });

  describe('constructor', () => {
    it('should create an instance', () => {
      expect(dto).toBeDefined();
      expect(dto).toBeInstanceOf(CustomerResponseDto);
    });

    it('should have undefined properties by default', () => {
      expect(dto.customerId).toBeUndefined();
      expect(dto.companyId).toBeUndefined();
      expect(dto.customerNm).toBeUndefined();
      expect(dto.createdBy).toBeUndefined();
      expect(dto.createdDt).toBeUndefined();
      expect(dto.changedBy).toBeUndefined();
      expect(dto.changedDt).toBeUndefined();
    });
  });

  describe('property assignment', () => {
    it('should allow setting all properties', () => {
      dto.customerId = 'CUST001';
      dto.companyId = 'COMP001';
      dto.customerNm = 'PT. Test Customer';
      dto.createdBy = 'admin';
      dto.createdDt = new Date('2023-01-01');
      dto.changedBy = 'admin';
      dto.changedDt = new Date('2023-01-02');

      expect(dto.customerId).toBe('CUST001');
      expect(dto.companyId).toBe('COMP001');
      expect(dto.customerNm).toBe('PT. Test Customer');
      expect(dto.createdBy).toBe('admin');
      expect(dto.createdDt).toEqual(new Date('2023-01-01'));
      expect(dto.changedBy).toBe('admin');
      expect(dto.changedDt).toEqual(new Date('2023-01-02'));
    });

    it('should handle string properties', () => {
      dto.customerId = 'TEST-ID';
      dto.companyId = 'TEST-COMP';
      dto.customerNm = 'Test Customer Name';
      dto.createdBy = 'test-user';
      dto.changedBy = 'test-user';

      expect(typeof dto.customerId).toBe('string');
      expect(typeof dto.companyId).toBe('string');
      expect(typeof dto.customerNm).toBe('string');
      expect(typeof dto.createdBy).toBe('string');
      expect(typeof dto.changedBy).toBe('string');
    });

    it('should handle Date properties', () => {
      const date1 = new Date('2023-01-01');
      const date2 = new Date('2023-01-02');

      dto.createdDt = date1;
      dto.changedDt = date2;

      expect(dto.createdDt).toBeInstanceOf(Date);
      expect(dto.changedDt).toBeInstanceOf(Date);
      expect(dto.createdDt).toEqual(date1);
      expect(dto.changedDt).toEqual(date2);
    });
  });

  describe('entity mapping', () => {
    it('should map from CustomerEntity using plainToClass', () => {
      const entity = new CustomerEntity(
        'CUST001',
        'COMP001',
        'PT. Test Customer Indonesia',
        'admin',
        new Date('2023-01-01'),
        'admin',
        new Date('2023-01-02'),
      );

      const responseDto = plainToClass(CustomerResponseDto, entity);

      expect(responseDto.customerId).toBe('CUST001');
      expect(responseDto.companyId).toBe('COMP001');
      expect(responseDto.customerNm).toBe('PT. Test Customer Indonesia');
      expect(responseDto.createdBy).toBe('admin');
      expect(responseDto.createdDt).toEqual(new Date('2023-01-01'));
      expect(responseDto.changedBy).toBe('admin');
      expect(responseDto.changedDt).toEqual(new Date('2023-01-02'));
    });

    it('should map from plain object using plainToClass', () => {
      const plainObject = {
        customerId: 'CUST002',
        companyId: 'COMP002',
        customerNm: 'PT. Another Customer',
        createdBy: 'user1',
        createdDt: new Date('2023-02-01'),
        changedBy: 'user2',
        changedDt: new Date('2023-02-02'),
      };

      const responseDto = plainToClass(CustomerResponseDto, plainObject);

      expect(responseDto.customerId).toBe('CUST002');
      expect(responseDto.companyId).toBe('COMP002');
      expect(responseDto.customerNm).toBe('PT. Another Customer');
      expect(responseDto.createdBy).toBe('user1');
      expect(responseDto.createdDt).toEqual(new Date('2023-02-01'));
      expect(responseDto.changedBy).toBe('user2');
      expect(responseDto.changedDt).toEqual(new Date('2023-02-02'));
    });

    it('should handle manual property assignment from entity', () => {
      const entity = new CustomerEntity(
        'CUST003',
        'COMP003',
        'PT. Manual Assignment Test',
        'creator',
        new Date('2023-03-01'),
        'modifier',
        new Date('2023-03-02'),
      );

      dto.customerId = entity.customerId;
      dto.companyId = entity.companyId;
      dto.customerNm = entity.customerNm;
      dto.createdBy = entity.createdBy;
      dto.createdDt = entity.createdDt;
      dto.changedBy = entity.changedBy;
      dto.changedDt = entity.changedDt;

      expect(dto.customerId).toBe(entity.customerId);
      expect(dto.companyId).toBe(entity.companyId);
      expect(dto.customerNm).toBe(entity.customerNm);
      expect(dto.createdBy).toBe(entity.createdBy);
      expect(dto.createdDt).toBe(entity.createdDt);
      expect(dto.changedBy).toBe(entity.changedBy);
      expect(dto.changedDt).toBe(entity.changedDt);
    });
  });

  describe('serialization', () => {
    it('should serialize to JSON correctly', () => {
      dto.customerId = 'CUST001';
      dto.companyId = 'COMP001';
      dto.customerNm = 'PT. Test Customer';
      dto.createdBy = 'admin';
      dto.createdDt = new Date('2023-01-01T00:00:00.000Z');
      dto.changedBy = 'admin';
      dto.changedDt = new Date('2023-01-02T00:00:00.000Z');

      const jsonString = JSON.stringify(dto);
      const parsed = JSON.parse(jsonString);

      expect(parsed.customerId).toBe('CUST001');
      expect(parsed.companyId).toBe('COMP001');
      expect(parsed.customerNm).toBe('PT. Test Customer');
      expect(parsed.createdBy).toBe('admin');
      expect(parsed.createdDt).toBe('2023-01-01T00:00:00.000Z');
      expect(parsed.changedBy).toBe('admin');
      expect(parsed.changedDt).toBe('2023-01-02T00:00:00.000Z');
    });

    it('should handle Object.assign', () => {
      const source = {
        customerId: 'CUST001',
        companyId: 'COMP001',
        customerNm: 'PT. Test Customer',
        createdBy: 'admin',
        createdDt: new Date('2023-01-01'),
        changedBy: 'admin',
        changedDt: new Date('2023-01-02'),
      };

      Object.assign(dto, source);

      expect(dto.customerId).toBe('CUST001');
      expect(dto.companyId).toBe('COMP001');
      expect(dto.customerNm).toBe('PT. Test Customer');
      expect(dto.createdBy).toBe('admin');
      expect(dto.createdDt).toEqual(new Date('2023-01-01'));
      expect(dto.changedBy).toBe('admin');
      expect(dto.changedDt).toEqual(new Date('2023-01-02'));
    });

    it('should handle spread operator', () => {
      dto.customerId = 'CUST001';
      dto.companyId = 'COMP001';
      dto.customerNm = 'PT. Test Customer';
      dto.createdBy = 'admin';
      dto.createdDt = new Date('2023-01-01');
      dto.changedBy = 'admin';
      dto.changedDt = new Date('2023-01-02');

      const spread = { ...dto };

      expect(spread.customerId).toBe('CUST001');
      expect(spread.companyId).toBe('COMP001');
      expect(spread.customerNm).toBe('PT. Test Customer');
      expect(spread.createdBy).toBe('admin');
      expect(spread.createdDt).toEqual(new Date('2023-01-01'));
      expect(spread.changedBy).toBe('admin');
      expect(spread.changedDt).toEqual(new Date('2023-01-02'));
    });
  });

  describe('@Expose decorator', () => {
    it('should expose all properties when used with class-transformer', () => {
      const entity = new CustomerEntity(
        'CUST001',
        'COMP001',
        'PT. Test Customer',
        'admin',
        new Date('2023-01-01'),
        'admin',
        new Date('2023-01-02'),
      );

      const responseDto = plainToClass(CustomerResponseDto, entity, {
        excludeExtraneousValues: true,
      });

      // All properties should be exposed due to @Expose decorators
      expect(responseDto.customerId).toBeDefined();
      expect(responseDto.companyId).toBeDefined();
      expect(responseDto.customerNm).toBeDefined();
      expect(responseDto.createdBy).toBeDefined();
      expect(responseDto.createdDt).toBeDefined();
      expect(responseDto.changedBy).toBeDefined();
      expect(responseDto.changedDt).toBeDefined();
    });

    it('should handle transformation with excludeExtraneousValues', () => {
      const plainObject = {
        customerId: 'CUST001',
        companyId: 'COMP001',
        customerNm: 'PT. Test Customer',
        createdBy: 'admin',
        createdDt: new Date('2023-01-01'),
        changedBy: 'admin',
        changedDt: new Date('2023-01-02'),
        extraProperty: 'should not be included',
      };

      const responseDto = plainToClass(CustomerResponseDto, plainObject, {
        excludeExtraneousValues: true,
      });

      expect(responseDto.customerId).toBe('CUST001');
      expect(responseDto.companyId).toBe('COMP001');
      expect(responseDto.customerNm).toBe('PT. Test Customer');
      expect(responseDto.createdBy).toBe('admin');
      expect(responseDto.createdDt).toEqual(new Date('2023-01-01'));
      expect(responseDto.changedBy).toBe('admin');
      expect(responseDto.changedDt).toEqual(new Date('2023-01-02'));
      expect((responseDto as any).extraProperty).toBeUndefined();
    });
  });

  describe('edge cases', () => {
    it('should handle null values', () => {
      dto.customerId = null as any;
      dto.companyId = null as any;
      dto.customerNm = null as any;
      dto.createdBy = null as any;
      dto.createdDt = null as any;
      dto.changedBy = null as any;
      dto.changedDt = null as any;

      expect(dto.customerId).toBeNull();
      expect(dto.companyId).toBeNull();
      expect(dto.customerNm).toBeNull();
      expect(dto.createdBy).toBeNull();
      expect(dto.createdDt).toBeNull();
      expect(dto.changedBy).toBeNull();
      expect(dto.changedDt).toBeNull();
    });

    it('should handle empty strings', () => {
      dto.customerId = '';
      dto.companyId = '';
      dto.customerNm = '';
      dto.createdBy = '';
      dto.changedBy = '';

      expect(dto.customerId).toBe('');
      expect(dto.companyId).toBe('');
      expect(dto.customerNm).toBe('');
      expect(dto.createdBy).toBe('');
      expect(dto.changedBy).toBe('');
    });

    it('should handle special characters in strings', () => {
      dto.customerId = 'CUST-001_@#$';
      dto.companyId = 'COMP-001_@#$';
      dto.customerNm = 'PT. Test & Co. (Indonesia) Ltd.';
      dto.createdBy = 'admin@test.com';
      dto.changedBy = 'admin@test.com';

      expect(dto.customerId).toBe('CUST-001_@#$');
      expect(dto.companyId).toBe('COMP-001_@#$');
      expect(dto.customerNm).toBe('PT. Test & Co. (Indonesia) Ltd.');
      expect(dto.createdBy).toBe('admin@test.com');
      expect(dto.changedBy).toBe('admin@test.com');
    });

    it('should handle unicode characters', () => {
      dto.customerId = 'テスト001';
      dto.companyId = 'カンパニー001';
      dto.customerNm = 'PT. テスト インドネシア 株式会社';
      dto.createdBy = 'テストユーザー';
      dto.changedBy = 'テストユーザー';

      expect(dto.customerId).toBe('テスト001');
      expect(dto.companyId).toBe('カンパニー001');
      expect(dto.customerNm).toBe('PT. テスト インドネシア 株式会社');
      expect(dto.createdBy).toBe('テストユーザー');
      expect(dto.changedBy).toBe('テストユーザー');
    });

    it('should handle very long strings', () => {
      const longString = 'A'.repeat(1000);

      dto.customerId = longString;
      dto.companyId = longString;
      dto.customerNm = longString;
      dto.createdBy = longString;
      dto.changedBy = longString;

      expect(dto.customerId.length).toBe(1000);
      expect(dto.companyId.length).toBe(1000);
      expect(dto.customerNm.length).toBe(1000);
      expect(dto.createdBy.length).toBe(1000);
      expect(dto.changedBy.length).toBe(1000);
    });

    it('should handle invalid dates gracefully', () => {
      const invalidDate = new Date('invalid-date');

      dto.createdDt = invalidDate;
      dto.changedDt = invalidDate;

      expect(dto.createdDt).toBeInstanceOf(Date);
      expect(dto.changedDt).toBeInstanceOf(Date);
      expect(isNaN(dto.createdDt.getTime())).toBe(true);
      expect(isNaN(dto.changedDt.getTime())).toBe(true);
    });
  });

  describe('property enumeration', () => {
    it('should enumerate all properties', () => {
      dto.customerId = 'CUST001';
      dto.companyId = 'COMP001';
      dto.customerNm = 'PT. Test Customer';
      dto.createdBy = 'admin';
      dto.createdDt = new Date();
      dto.changedBy = 'admin';
      dto.changedDt = new Date();

      const keys = Object.keys(dto);
      expect(keys).toContain('customerId');
      expect(keys).toContain('companyId');
      expect(keys).toContain('customerNm');
      expect(keys).toContain('createdBy');
      expect(keys).toContain('createdDt');
      expect(keys).toContain('changedBy');
      expect(keys).toContain('changedDt');
    });

    it('should have writable and enumerable properties', () => {
      dto.customerId = 'CUST001';

      const descriptor = Object.getOwnPropertyDescriptor(dto, 'customerId');
      expect(descriptor).toBeDefined();
      expect(descriptor?.writable).toBe(true);
      expect(descriptor?.enumerable).toBe(true);
      expect(descriptor?.configurable).toBe(true);
    });
  });
});
