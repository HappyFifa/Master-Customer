import { validate } from 'class-validator';
import { RegistrationDto } from './RegistrationDto';

describe('RegistrationDto', () => {
  let dto: RegistrationDto;

  beforeEach(() => {
    dto = new RegistrationDto();
  });

  describe('valid data', () => {
    it('should validate successfully with all required fields', async () => {
      dto.company_nm = 'Test Company';
      dto.company_email = 'test@company.com';
      dto.company_phone = '+1234567890';
      dto.domain_url = 'https://test.com';
      dto.logo_url = 'https://test.com/logo.png';
      dto.admin_full_nm = 'John Doe';
      dto.admin_email = 'admin@test.com';
      dto.admin_passwd_hash = 'hashedpassword123';

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should validate successfully with all fields including optional ones', async () => {
      dto.company_nm = 'Test Company';
      dto.company_email = 'test@company.com';
      dto.company_phone = '+1234567890';
      dto.domain_url = 'https://test.com';
      dto.logo_url = 'https://test.com/logo.png';
      dto.admin_full_nm = 'John Doe';
      dto.admin_email = 'admin@test.com';
      dto.admin_passwd_hash = 'hashedpassword123';
      dto.admin_phone = '+0987654321';
      dto.trial_days = 30;

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should validate successfully without optional fields', async () => {
      dto.company_nm = 'Test Company';
      dto.company_email = 'test@company.com';
      dto.company_phone = '+1234567890';
      dto.domain_url = 'https://test.com';
      dto.logo_url = 'https://test.com/logo.png';
      dto.admin_full_nm = 'John Doe';
      dto.admin_email = 'admin@test.com';
      dto.admin_passwd_hash = 'hashedpassword123';
      // admin_phone and trial_days are undefined

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });
  });

  describe('company_nm validation', () => {
    beforeEach(() => {
      // Set all required fields to valid values except the one being tested
      dto.company_email = 'test@company.com';
      dto.company_phone = '+1234567890';
      dto.domain_url = 'https://test.com';
      dto.logo_url = 'https://test.com/logo.png';
      dto.admin_full_nm = 'John Doe';
      dto.admin_email = 'admin@test.com';
      dto.admin_passwd_hash = 'hashedpassword123';
    });

    it('should fail validation with empty company_nm', async () => {
      dto.company_nm = '';

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      
      const companyNameError = errors.find(error => error.property === 'company_nm');
      expect(companyNameError).toBeDefined();
      expect(companyNameError?.constraints).toHaveProperty('isNotEmpty');
    });

    it('should fail validation with non-string company_nm', async () => {
      dto.company_nm = 123 as any;

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      
      const companyNameError = errors.find(error => error.property === 'company_nm');
      expect(companyNameError).toBeDefined();
      expect(companyNameError?.constraints).toHaveProperty('isString');
    });

    it('should validate with valid company_nm', async () => {
      dto.company_nm = 'Valid Company Name Ltd.';

      const errors = await validate(dto);
      const companyNameError = errors.find(error => error.property === 'company_nm');
      expect(companyNameError).toBeUndefined();
    });
  });

  describe('company_email validation', () => {
    beforeEach(() => {
      dto.company_nm = 'Test Company';
      dto.company_phone = '+1234567890';
      dto.domain_url = 'https://test.com';
      dto.logo_url = 'https://test.com/logo.png';
      dto.admin_full_nm = 'John Doe';
      dto.admin_email = 'admin@test.com';
      dto.admin_passwd_hash = 'hashedpassword123';
    });

    it('should fail validation with invalid email format', async () => {
      dto.company_email = 'invalid-email';

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      
      const emailError = errors.find(error => error.property === 'company_email');
      expect(emailError).toBeDefined();
      expect(emailError?.constraints).toHaveProperty('isEmail');
    });

    it('should fail validation with empty company_email', async () => {
      dto.company_email = '';

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      
      const emailError = errors.find(error => error.property === 'company_email');
      expect(emailError).toBeDefined();
      expect(emailError?.constraints).toHaveProperty('isNotEmpty');
    });

    it('should validate with valid email formats', async () => {
      const validEmails = [
        'test@company.com',
        'user.name@company.co.uk',
        'user+tag@company-name.org',
        'admin@sub.domain.com',
      ];

      for (const email of validEmails) {
        dto.company_email = email;
        const errors = await validate(dto);
        const emailError = errors.find(error => error.property === 'company_email');
        expect(emailError).toBeUndefined();
      }
    });
  });

  describe('admin_email validation', () => {
    beforeEach(() => {
      dto.company_nm = 'Test Company';
      dto.company_email = 'test@company.com';
      dto.company_phone = '+1234567890';
      dto.domain_url = 'https://test.com';
      dto.logo_url = 'https://test.com/logo.png';
      dto.admin_full_nm = 'John Doe';
      dto.admin_passwd_hash = 'hashedpassword123';
    });

    it('should fail validation with invalid admin email format', async () => {
      dto.admin_email = 'invalid-admin-email';

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      
      const emailError = errors.find(error => error.property === 'admin_email');
      expect(emailError).toBeDefined();
      expect(emailError?.constraints).toHaveProperty('isEmail');
    });

    it('should fail validation with empty admin_email', async () => {
      dto.admin_email = '';

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      
      const emailError = errors.find(error => error.property === 'admin_email');
      expect(emailError).toBeDefined();
      expect(emailError?.constraints).toHaveProperty('isNotEmpty');
    });

    it('should validate with valid admin email', async () => {
      dto.admin_email = 'admin@company.com';

      const errors = await validate(dto);
      const emailError = errors.find(error => error.property === 'admin_email');
      expect(emailError).toBeUndefined();
    });
  });

  describe('string field validations', () => {
    beforeEach(() => {
      dto.company_nm = 'Test Company';
      dto.company_email = 'test@company.com';
      dto.admin_email = 'admin@test.com';
      dto.admin_passwd_hash = 'hashedpassword123';
    });

    const stringFields = [
      'company_phone',
      'domain_url',
      'logo_url',
      'admin_full_nm',
      'admin_passwd_hash',
    ];

    stringFields.forEach(field => {
      it(`should fail validation with empty ${field}`, async () => {
        // Set all required fields except the one being tested
        dto.company_phone = '+1234567890';
        dto.domain_url = 'https://test.com';
        dto.logo_url = 'https://test.com/logo.png';
        dto.admin_full_nm = 'John Doe';
        dto.admin_passwd_hash = 'hashedpassword123';
        
        (dto as any)[field] = '';

        const errors = await validate(dto);
        expect(errors.length).toBeGreaterThan(0);
        
        const fieldError = errors.find(error => error.property === field);
        expect(fieldError).toBeDefined();
        expect(fieldError?.constraints).toHaveProperty('isNotEmpty');
      });

      it(`should fail validation with non-string ${field}`, async () => {
        // Set all required fields except the one being tested
        dto.company_phone = '+1234567890';
        dto.domain_url = 'https://test.com';
        dto.logo_url = 'https://test.com/logo.png';
        dto.admin_full_nm = 'John Doe';
        dto.admin_passwd_hash = 'hashedpassword123';
        
        (dto as any)[field] = 123;

        const errors = await validate(dto);
        expect(errors.length).toBeGreaterThan(0);
        
        const fieldError = errors.find(error => error.property === field);
        expect(fieldError).toBeDefined();
        expect(fieldError?.constraints).toHaveProperty('isString');
      });
    });
  });

  describe('optional field validations', () => {
    beforeEach(() => {
      dto.company_nm = 'Test Company';
      dto.company_email = 'test@company.com';
      dto.company_phone = '+1234567890';
      dto.domain_url = 'https://test.com';
      dto.logo_url = 'https://test.com/logo.png';
      dto.admin_full_nm = 'John Doe';
      dto.admin_email = 'admin@test.com';
      dto.admin_passwd_hash = 'hashedpassword123';
    });

    describe('admin_phone validation', () => {
      it('should validate when admin_phone is undefined', async () => {
        // admin_phone is undefined by default
        const errors = await validate(dto);
        const phoneError = errors.find(error => error.property === 'admin_phone');
        expect(phoneError).toBeUndefined();
      });

      it('should validate when admin_phone is a valid string', async () => {
        dto.admin_phone = '+0987654321';

        const errors = await validate(dto);
        const phoneError = errors.find(error => error.property === 'admin_phone');
        expect(phoneError).toBeUndefined();
      });

      it('should fail validation when admin_phone is not a string', async () => {
        dto.admin_phone = 123 as any;

        const errors = await validate(dto);
        expect(errors.length).toBeGreaterThan(0);
        
        const phoneError = errors.find(error => error.property === 'admin_phone');
        expect(phoneError).toBeDefined();
        expect(phoneError?.constraints).toHaveProperty('isString');
      });

      it('should validate when admin_phone is an empty string', async () => {
        dto.admin_phone = '';

        const errors = await validate(dto);
        const phoneError = errors.find(error => error.property === 'admin_phone');
        expect(phoneError).toBeUndefined();
      });
    });

    describe('trial_days validation', () => {
      it('should validate when trial_days is undefined', async () => {
        // trial_days is undefined by default
        const errors = await validate(dto);
        const trialError = errors.find(error => error.property === 'trial_days');
        expect(trialError).toBeUndefined();
      });

      it('should validate when trial_days is a valid number', async () => {
        dto.trial_days = 30;

        const errors = await validate(dto);
        const trialError = errors.find(error => error.property === 'trial_days');
        expect(trialError).toBeUndefined();
      });

      it('should validate when trial_days is zero', async () => {
        dto.trial_days = 0;

        const errors = await validate(dto);
        const trialError = errors.find(error => error.property === 'trial_days');
        expect(trialError).toBeUndefined();
      });

      it('should validate when trial_days is a negative number', async () => {
        dto.trial_days = -1;

        const errors = await validate(dto);
        const trialError = errors.find(error => error.property === 'trial_days');
        expect(trialError).toBeUndefined();
      });

      it('should fail validation when trial_days is not a number', async () => {
        dto.trial_days = 'thirty' as any;

        const errors = await validate(dto);
        expect(errors.length).toBeGreaterThan(0);
        
        const trialError = errors.find(error => error.property === 'trial_days');
        expect(trialError).toBeDefined();
        expect(trialError?.constraints).toHaveProperty('isNumber');
      });
    });
  });

  describe('missing required fields', () => {
    it('should fail validation when all fields are missing', async () => {
      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);

      const requiredFields = [
        'company_nm',
        'company_email',
        'company_phone',
        'domain_url',
        'logo_url',
        'admin_full_nm',
        'admin_email',
        'admin_passwd_hash',
      ];

      const errorProperties = errors.map(error => error.property);
      requiredFields.forEach(field => {
        expect(errorProperties).toContain(field);
      });
    });

    it('should not require optional fields', async () => {
      dto.company_nm = 'Test Company';
      dto.company_email = 'test@company.com';
      dto.company_phone = '+1234567890';
      dto.domain_url = 'https://test.com';
      dto.logo_url = 'https://test.com/logo.png';
      dto.admin_full_nm = 'John Doe';
      dto.admin_email = 'admin@test.com';
      dto.admin_passwd_hash = 'hashedpassword123';
      // admin_phone and trial_days are not set

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });
  });

  describe('edge cases', () => {
    beforeEach(() => {
      dto.company_nm = 'Test Company';
      dto.company_email = 'test@company.com';
      dto.company_phone = '+1234567890';
      dto.domain_url = 'https://test.com';
      dto.logo_url = 'https://test.com/logo.png';
      dto.admin_full_nm = 'John Doe';
      dto.admin_email = 'admin@test.com';
      dto.admin_passwd_hash = 'hashedpassword123';
    });

    it('should handle very long strings', async () => {
      const longString = 'a'.repeat(1000);
      dto.company_nm = longString;
      dto.admin_full_nm = longString;

      const errors = await validate(dto);
      const companyNameError = errors.find(error => error.property === 'company_nm');
      const adminNameError = errors.find(error => error.property === 'admin_full_nm');
      
      expect(companyNameError).toBeUndefined();
      expect(adminNameError).toBeUndefined();
    });

    it('should handle special characters in strings', async () => {
      dto.company_nm = 'Test & Company Ltd. (2024)';
      dto.admin_full_nm = 'José María García-López';
      dto.company_phone = '+1 (555) 123-4567';

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should handle unicode characters', async () => {
      dto.company_nm = '测试公司';
      dto.admin_full_nm = 'Владимир Петров';

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should handle very large trial_days number', async () => {
      dto.trial_days = 999999;

      const errors = await validate(dto);
      const trialError = errors.find(error => error.property === 'trial_days');
      expect(trialError).toBeUndefined();
    });

    it('should handle floating point trial_days', async () => {
      dto.trial_days = 30.5;

      const errors = await validate(dto);
      const trialError = errors.find(error => error.property === 'trial_days');
      expect(trialError).toBeUndefined();
    });

    it('should handle various URL formats', async () => {
      const urlCases = [
        'https://example.com',
        'http://localhost:3000',
        'https://sub.domain.co.uk/path?query=value',
        'https://example.com:8080/app',
      ];

      for (const url of urlCases) {
        dto.domain_url = url;
        dto.logo_url = url + '/logo.png';

        const errors = await validate(dto);
        const domainError = errors.find(error => error.property === 'domain_url');
        const logoError = errors.find(error => error.property === 'logo_url');
        
        expect(domainError).toBeUndefined();
        expect(logoError).toBeUndefined();
      }
    });
  });
});
