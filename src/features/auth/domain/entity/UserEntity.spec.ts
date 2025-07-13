import { validate } from 'class-validator';
import { CompanyEntity, UserEntity, CreateUserDto, LoginDto, LoginResponseDto } from './UserEntity';

describe('UserEntity Domain Objects', () => {
  describe('CompanyEntity', () => {
    it('should create a company entity with all properties', () => {
      const company = new CompanyEntity(
        'Test Company',
        'test@company.com',
        '1234567890',
        'https://test.com',
        'https://test.com/logo.png',
        'John Doe',
        'admin@test.com',
        'hashedpassword',
        '0987654321',
        30,
      );

      expect(company.company_nm).toBe('Test Company');
      expect(company.company_email).toBe('test@company.com');
      expect(company.company_phone).toBe('1234567890');
      expect(company.domain_url).toBe('https://test.com');
      expect(company.logo_url).toBe('https://test.com/logo.png');
      expect(company.admin_full_nm).toBe('John Doe');
      expect(company.admin_email).toBe('admin@test.com');
      expect(company.admin_passwd_hash).toBe('hashedpassword');
      expect(company.admin_phone).toBe('0987654321');
      expect(company.trial_days).toBe(30);
    });

    it('should create a company entity with optional parameters undefined', () => {
      const company = new CompanyEntity(
        'Test Company',
        'test@company.com',
        '1234567890',
        'https://test.com',
        'https://test.com/logo.png',
        'John Doe',
        'admin@test.com',
        'hashedpassword',
      );

      expect(company.company_nm).toBe('Test Company');
      expect(company.company_email).toBe('test@company.com');
      expect(company.company_phone).toBe('1234567890');
      expect(company.domain_url).toBe('https://test.com');
      expect(company.logo_url).toBe('https://test.com/logo.png');
      expect(company.admin_full_nm).toBe('John Doe');
      expect(company.admin_email).toBe('admin@test.com');
      expect(company.admin_passwd_hash).toBe('hashedpassword');
      expect(company.admin_phone).toBeUndefined();
      expect(company.trial_days).toBeUndefined();
    });

    it('should handle empty strings', () => {
      const company = new CompanyEntity(
        '',
        '',
        '',
        '',
        '',
        '',
        '',
        '',
        '',
        0,
      );

      expect(company.company_nm).toBe('');
      expect(company.company_email).toBe('');
      expect(company.company_phone).toBe('');
      expect(company.domain_url).toBe('');
      expect(company.logo_url).toBe('');
      expect(company.admin_full_nm).toBe('');
      expect(company.admin_email).toBe('');
      expect(company.admin_passwd_hash).toBe('');
      expect(company.admin_phone).toBe('');
      expect(company.trial_days).toBe(0);
    });

    it('should allow property modification (entities are not immutable by default)', () => {
      const company = new CompanyEntity(
        'Test Company',
        'test@company.com',
        '1234567890',
        'https://test.com',
        'https://test.com/logo.png',
        'John Doe',
        'admin@test.com',
        'hashedpassword',
      );

      // JavaScript objects are mutable by default unless frozen
      expect(() => {
        (company as any).company_nm = 'Modified Company';
      }).not.toThrow();
    });
  });

  describe('UserEntity', () => {
    it('should create a user entity with all properties', () => {
      const user = new UserEntity(
        'user-id-123',
        'testuser',
        'hashedpassword',
        'admin',
        'test@example.com',
        'refresh-token-123',
      );

      expect(user.id).toBe('user-id-123');
      expect(user.username).toBe('testuser');
      expect(user.password).toBe('hashedpassword');
      expect(user.role).toBe('admin');
      expect(user.email).toBe('test@example.com');
      expect(user.refreshToken).toBe('refresh-token-123');
    });

    it('should create a user entity with optional parameters undefined', () => {
      const user = new UserEntity(
        'user-id-123',
        'testuser',
        'hashedpassword',
        'staff',
      );

      expect(user.id).toBe('user-id-123');
      expect(user.username).toBe('testuser');
      expect(user.password).toBe('hashedpassword');
      expect(user.role).toBe('staff');
      expect(user.email).toBeUndefined();
      expect(user.refreshToken).toBeUndefined();
    });

    it('should handle all valid roles', () => {
      const roles = ['admin', 'staff', 'viewer'] as const;

      roles.forEach(role => {
        const user = new UserEntity(
          'user-id',
          'username',
          'password',
          role,
        );

        expect(user.role).toBe(role);
      });
    });

    it('should allow property modification (entities are not immutable by default)', () => {
      const user = new UserEntity(
        'user-id-123',
        'testuser',
        'hashedpassword',
        'admin',
      );

      // JavaScript objects are mutable by default unless frozen
      expect(() => {
        (user as any).id = 'modified-id';
      }).not.toThrow();

      expect(() => {
        (user as any).username = 'modifieduser';
      }).not.toThrow();
    });

    it('should handle empty strings for optional properties', () => {
      const user = new UserEntity(
        'user-id-123',
        'testuser',
        'hashedpassword',
        'viewer',
        '',
        '',
      );

      expect(user.email).toBe('');
      expect(user.refreshToken).toBe('');
    });
  });

  describe('CreateUserDto', () => {
    it('should validate successfully with valid data', async () => {
      const dto = new CreateUserDto();
      dto.username = 'testuser';
      dto.password = 'password123';
      dto.role = 'admin';

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should validate all valid roles', async () => {
      const roles = ['admin', 'staff', 'viewer'] as const;

      for (const role of roles) {
        const dto = new CreateUserDto();
        dto.username = 'testuser';
        dto.password = 'password123';
        dto.role = role;

        const errors = await validate(dto);
        expect(errors).toHaveLength(0);
      }
    });

    it('should fail validation with invalid role', async () => {
      const dto = new CreateUserDto();
      dto.username = 'testuser';
      dto.password = 'password123';
      dto.role = 'invalid-role' as any;

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].constraints).toHaveProperty('isEnum');
    });

    it('should fail validation with empty username', async () => {
      const dto = new CreateUserDto();
      dto.username = '';
      dto.password = 'password123';
      dto.role = 'admin';

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      
      const usernameError = errors.find(error => error.property === 'username');
      expect(usernameError).toBeDefined();
      expect(usernameError?.constraints).toHaveProperty('isNotEmpty');
    });

    it('should fail validation with empty password', async () => {
      const dto = new CreateUserDto();
      dto.username = 'testuser';
      dto.password = '';
      dto.role = 'admin';

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      
      const passwordError = errors.find(error => error.property === 'password');
      expect(passwordError).toBeDefined();
      expect(passwordError?.constraints).toHaveProperty('isNotEmpty');
    });

    it('should fail validation with missing required fields', async () => {
      const dto = new CreateUserDto();

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);

      const propertyNames = errors.map(error => error.property);
      expect(propertyNames).toContain('username');
      expect(propertyNames).toContain('password');
      expect(propertyNames).toContain('role');
    });

    it('should fail validation with non-string username', async () => {
      const dto = new CreateUserDto();
      dto.username = 123 as any;
      dto.password = 'password123';
      dto.role = 'admin';

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      
      const usernameError = errors.find(error => error.property === 'username');
      expect(usernameError).toBeDefined();
      expect(usernameError?.constraints).toHaveProperty('isString');
    });

    it('should fail validation with non-string password', async () => {
      const dto = new CreateUserDto();
      dto.username = 'testuser';
      dto.password = 123 as any;
      dto.role = 'admin';

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      
      const passwordError = errors.find(error => error.property === 'password');
      expect(passwordError).toBeDefined();
      expect(passwordError?.constraints).toHaveProperty('isString');
    });
  });

  describe('LoginDto', () => {
    it('should validate successfully with valid data', async () => {
      const dto = new LoginDto();
      dto.username = 'testuser';
      dto.password = 'password123';

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should fail validation with empty username', async () => {
      const dto = new LoginDto();
      dto.username = '';
      dto.password = 'password123';

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      
      const usernameError = errors.find(error => error.property === 'username');
      expect(usernameError).toBeDefined();
      expect(usernameError?.constraints).toHaveProperty('isNotEmpty');
    });

    it('should fail validation with empty password', async () => {
      const dto = new LoginDto();
      dto.username = 'testuser';
      dto.password = '';

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      
      const passwordError = errors.find(error => error.property === 'password');
      expect(passwordError).toBeDefined();
      expect(passwordError?.constraints).toHaveProperty('isNotEmpty');
    });

    it('should fail validation with missing required fields', async () => {
      const dto = new LoginDto();

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);

      const propertyNames = errors.map(error => error.property);
      expect(propertyNames).toContain('username');
      expect(propertyNames).toContain('password');
    });

    it('should fail validation with non-string types', async () => {
      const dto = new LoginDto();
      dto.username = 123 as any;
      dto.password = true as any;

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);

      const usernameError = errors.find(error => error.property === 'username');
      const passwordError = errors.find(error => error.property === 'password');
      
      expect(usernameError?.constraints).toHaveProperty('isString');
      expect(passwordError?.constraints).toHaveProperty('isString');
    });

    it('should handle very long credentials', async () => {
      const dto = new LoginDto();
      dto.username = 'a'.repeat(1000);
      dto.password = 'b'.repeat(1000);

      const errors = await validate(dto);
      expect(errors).toHaveLength(0); // Should still validate as strings
    });

    it('should handle special characters', async () => {
      const dto = new LoginDto();
      dto.username = 'user@example.com';
      dto.password = 'P@ssw0rd!#$%';

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });
  });

  describe('LoginResponseDto', () => {
    it('should create a login response dto with access token', () => {
      const response = new LoginResponseDto();
      response.access_token = 'mock-access-token-123';

      expect(response.access_token).toBe('mock-access-token-123');
    });

    it('should handle empty access token', () => {
      const response = new LoginResponseDto();
      response.access_token = '';

      expect(response.access_token).toBe('');
    });

    it('should handle very long access token', () => {
      const longToken = 'a'.repeat(2000);
      const response = new LoginResponseDto();
      response.access_token = longToken;

      expect(response.access_token).toBe(longToken);
    });
  });

  describe('Entity creation edge cases', () => {
    it('should handle null/undefined values gracefully for CompanyEntity', () => {
      expect(() => {
        new CompanyEntity(
          null as any,
          undefined as any,
          null as any,
          undefined as any,
          null as any,
          undefined as any,
          null as any,
          undefined as any,
          null as any,
          undefined as any,
        );
      }).not.toThrow();
    });

    it('should handle null/undefined values gracefully for UserEntity', () => {
      expect(() => {
        new UserEntity(
          null as any,
          undefined as any,
          null as any,
          'admin',
          undefined as any,
          null as any,
        );
      }).not.toThrow();
    });

    it('should handle numeric values for string properties in CompanyEntity', () => {
      const company = new CompanyEntity(
        123 as any,
        456 as any,
        789 as any,
        'https://test.com',
        'https://test.com/logo.png',
        'John Doe',
        'admin@test.com',
        'hashedpassword',
      );

      expect(company.company_nm).toBe(123);
      expect(company.company_email).toBe(456);
      expect(company.company_phone).toBe(789);
    });

    it('should handle boolean values for string properties in UserEntity', () => {
      const user = new UserEntity(
        true as any,
        false as any,
        'hashedpassword',
        'admin',
        'test@example.com',
      );

      expect(user.id).toBe(true);
      expect(user.username).toBe(false);
    });
  });
});
