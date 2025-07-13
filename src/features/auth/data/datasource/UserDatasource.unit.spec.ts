import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { UserDatasource } from './UserDatasource';
import { PrismaService } from '../../../../core/services/prisma.service';
import { UserEntity, CompanyEntity } from '../../domain/entity/UserEntity';

describe('UserDatasource - Unit Tests', () => {
  let datasource: UserDatasource;
  let prismaService: PrismaService;

  const mockPrismaService = {
    $queryRawUnsafe: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserDatasource,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    datasource = module.get<UserDatasource>(UserDatasource);
    prismaService = module.get<PrismaService>(PrismaService);

    // Reset mocks
    jest.clearAllMocks();
  });

  describe('findByUsername', () => {
    const validUsername = 'admin@testcompany.com';
    
    const mockDatabaseUser = {
      id: 'user-123',
      username: 'admin@testcompany.com',
      password: 'hashedpassword123',
      role: 'admin',
      email: 'admin@testcompany.com',
      refreshToken: 'refresh-token-123',
    };

    // Positive Test Cases
    describe('Positive Cases', () => {
      it('should find user by username successfully', async () => {
        mockPrismaService.$queryRawUnsafe.mockResolvedValue([mockDatabaseUser]);

        const result = await datasource.findByUsername(validUsername);

        expect(prismaService.$queryRawUnsafe).toHaveBeenCalledWith(
          `SELECT * FROM company.sp_login_user($1)`,
          validUsername
        );
        expect(result).toBeInstanceOf(UserEntity);
        expect(result).toEqual(
          new UserEntity(
            mockDatabaseUser.id,
            mockDatabaseUser.username,
            mockDatabaseUser.password,
            mockDatabaseUser.role as 'admin' | 'staff' | 'viewer',
            mockDatabaseUser.email,
            mockDatabaseUser.refreshToken
          )
        );
      });

      it('should handle different user roles', async () => {
        const staffUser = {
          ...mockDatabaseUser,
          id: 'user-456',
          username: 'staff@testcompany.com',
          role: 'staff',
          email: 'staff@testcompany.com',
        };

        mockPrismaService.$queryRawUnsafe.mockResolvedValue([staffUser]);

        const result = await datasource.findByUsername('staff@testcompany.com');

        expect(prismaService.$queryRawUnsafe).toHaveBeenCalledWith(
          `SELECT * FROM company.sp_login_user($1)`,
          'staff@testcompany.com'
        );
        expect(result).toBeInstanceOf(UserEntity);
        expect(result?.role).toBe('staff');
        expect(result?.email).toBe('staff@testcompany.com');
      });

      it('should handle viewer role', async () => {
        const viewerUser = {
          ...mockDatabaseUser,
          id: 'user-789',
          username: 'viewer@testcompany.com',
          role: 'viewer',
          email: 'viewer@testcompany.com',
        };

        mockPrismaService.$queryRawUnsafe.mockResolvedValue([viewerUser]);

        const result = await datasource.findByUsername('viewer@testcompany.com');

        expect(result).toBeInstanceOf(UserEntity);
        expect(result?.role).toBe('viewer');
        expect(result?.email).toBe('viewer@testcompany.com');
      });

      it('should handle user without optional fields', async () => {
        const userWithoutOptionals = {
          ...mockDatabaseUser,
          email: null,
          refreshToken: null,
        };

        mockPrismaService.$queryRawUnsafe.mockResolvedValue([userWithoutOptionals]);

        const result = await datasource.findByUsername(validUsername);

        expect(result).toBeInstanceOf(UserEntity);
        expect(result!.email).toBeUndefined();
        expect(result!.refreshToken).toBeUndefined();
      });

      it('should handle username with leading/trailing spaces', async () => {
        const usernameWithSpaces = '  admin@testcompany.com  ';
        mockPrismaService.$queryRawUnsafe.mockResolvedValue([mockDatabaseUser]);

        const result = await datasource.findByUsername(usernameWithSpaces);

        expect(prismaService.$queryRawUnsafe).toHaveBeenCalledWith(
          `SELECT * FROM company.sp_login_user($1)`,
          'admin@testcompany.com' // Should be trimmed
        );
        expect(result).toBeInstanceOf(UserEntity);
      });

      it('should return null when user not found', async () => {
        mockPrismaService.$queryRawUnsafe.mockResolvedValue([]);

        const result = await datasource.findByUsername('nonexistent@example.com');

        expect(prismaService.$queryRawUnsafe).toHaveBeenCalledWith(
          `SELECT * FROM company.sp_login_user($1)`,
          'nonexistent@example.com'
        );
        expect(result).toBeNull();
      });

      it('should return null when result is undefined', async () => {
        mockPrismaService.$queryRawUnsafe.mockResolvedValue(undefined);

        const result = await datasource.findByUsername(validUsername);

        expect(result).toBeNull();
      });
    });

    // Negative Test Cases
    describe('Negative Cases', () => {
      it('should throw BadRequestException for empty username', async () => {
        await expect(datasource.findByUsername('')).rejects.toThrow(
          BadRequestException
        );
        expect(prismaService.$queryRawUnsafe).not.toHaveBeenCalled();
      });

      it('should throw BadRequestException for null username', async () => {
        await expect(datasource.findByUsername(null as any)).rejects.toThrow(
          BadRequestException
        );
        expect(prismaService.$queryRawUnsafe).not.toHaveBeenCalled();
      });

      it('should throw BadRequestException for undefined username', async () => {
        await expect(datasource.findByUsername(undefined as any)).rejects.toThrow(
          BadRequestException
        );
        expect(prismaService.$queryRawUnsafe).not.toHaveBeenCalled();
      });

      it('should throw BadRequestException for non-string username', async () => {
        await expect(datasource.findByUsername(123 as any)).rejects.toThrow(
          BadRequestException
        );
        expect(prismaService.$queryRawUnsafe).not.toHaveBeenCalled();
      });

      it('should throw BadRequestException for whitespace-only username', async () => {
        await expect(datasource.findByUsername('   ')).rejects.toThrow(
          BadRequestException
        );
        expect(prismaService.$queryRawUnsafe).not.toHaveBeenCalled();
      });

      it('should throw InternalServerErrorException for invalid user role', async () => {
        const userWithInvalidRole = {
          ...mockDatabaseUser,
          role: 'invalid-role',
        };

        mockPrismaService.$queryRawUnsafe.mockResolvedValue([userWithInvalidRole]);

        await expect(datasource.findByUsername(validUsername)).rejects.toThrow(
          InternalServerErrorException
        );
        expect(prismaService.$queryRawUnsafe).toHaveBeenCalledWith(
          `SELECT * FROM company.sp_login_user($1)`,
          validUsername
        );
      });

      it('should throw InternalServerErrorException for database errors', async () => {
        const dbError = new Error('Database connection failed');
        mockPrismaService.$queryRawUnsafe.mockRejectedValue(dbError);

        await expect(datasource.findByUsername(validUsername)).rejects.toThrow(
          InternalServerErrorException
        );
        expect(prismaService.$queryRawUnsafe).toHaveBeenCalledWith(
          `SELECT * FROM company.sp_login_user($1)`,
          validUsername
        );
      });
    });

    // Edge Cases
    describe('Edge Cases', () => {
      it('should handle very long username', async () => {
        const longUsername = 'a'.repeat(100) + '@testcompany.com';
        mockPrismaService.$queryRawUnsafe.mockResolvedValue([mockDatabaseUser]);

        const result = await datasource.findByUsername(longUsername);

        expect(prismaService.$queryRawUnsafe).toHaveBeenCalledWith(
          `SELECT * FROM company.sp_login_user($1)`,
          longUsername
        );
        expect(result).toBeInstanceOf(UserEntity);
      });

      it('should handle username with special characters', async () => {
        const specialUsername = 'admin+test@test-company.co.uk';
        mockPrismaService.$queryRawUnsafe.mockResolvedValue([mockDatabaseUser]);

        const result = await datasource.findByUsername(specialUsername);

        expect(prismaService.$queryRawUnsafe).toHaveBeenCalledWith(
          `SELECT * FROM company.sp_login_user($1)`,
          specialUsername
        );
        expect(result).toBeInstanceOf(UserEntity);
      });

      it('should handle multiple users returned (should take first)', async () => {
        const multipleUsers = [
          mockDatabaseUser,
          { ...mockDatabaseUser, id: 'user-456' },
        ];

        mockPrismaService.$queryRawUnsafe.mockResolvedValue(multipleUsers);

        const result = await datasource.findByUsername(validUsername);

        expect(result).toBeInstanceOf(UserEntity);
        expect(result!.id).toBe('user-123'); // Should take first user
      });
    });
  });

  describe('findByCompanyEmail', () => {
    const validCompanyEmail = 'test@company.com';
    
    const mockDatabaseCompany = {
      id: 'company-123',
      company_nm: 'Test Company',
      company_email: 'test@company.com',
      company_phone: '+1234567890',
      domain_url: 'https://testcompany.com',
      logo_url: 'https://testcompany.com/logo.png',
      admin_full_nm: 'Admin User',
      admin_email: 'admin@testcompany.com',
      admin_passwd_hash: 'hashedpassword123',
      admin_phone: '+0987654321',
      trial_days: 30,
    };

    // Positive Test Cases
    describe('Positive Cases', () => {
      it('should find company by email successfully', async () => {
        mockPrismaService.$queryRawUnsafe.mockResolvedValue([mockDatabaseCompany]);

        const result = await datasource.findByCompanyEmail(validCompanyEmail);

        expect(prismaService.$queryRawUnsafe).toHaveBeenCalledWith(
          `SELECT * FROM company.sp_find_company_by_email($1)`,
          validCompanyEmail
        );
        expect(result).toBeInstanceOf(CompanyEntity);
        expect(result!.company_nm).toBe(mockDatabaseCompany.company_nm);
        expect(result!.company_email).toBe(mockDatabaseCompany.company_email);
      });

      it('should handle email case insensitivity', async () => {
        const uppercaseEmail = 'TEST@COMPANY.COM';
        mockPrismaService.$queryRawUnsafe.mockResolvedValue([mockDatabaseCompany]);

        const result = await datasource.findByCompanyEmail(uppercaseEmail);

        expect(prismaService.$queryRawUnsafe).toHaveBeenCalledWith(
          `SELECT * FROM company.sp_find_company_by_email($1)`,
          'test@company.com' // Should be lowercased
        );
        expect(result).toBeInstanceOf(CompanyEntity);
      });

      it('should handle email with leading/trailing spaces', async () => {
        const emailWithSpaces = '  test@company.com  ';
        mockPrismaService.$queryRawUnsafe.mockResolvedValue([mockDatabaseCompany]);

        const result = await datasource.findByCompanyEmail(emailWithSpaces);

        expect(prismaService.$queryRawUnsafe).toHaveBeenCalledWith(
          `SELECT * FROM company.sp_find_company_by_email($1)`,
          'test@company.com' // Should be trimmed and lowercased
        );
        expect(result).toBeInstanceOf(CompanyEntity);
      });

      it('should return null when company not found', async () => {
        mockPrismaService.$queryRawUnsafe.mockResolvedValue([]);

        const result = await datasource.findByCompanyEmail('nonexistent@company.com');

        expect(prismaService.$queryRawUnsafe).toHaveBeenCalledWith(
          `SELECT * FROM company.sp_find_company_by_email($1)`,
          'nonexistent@company.com'
        );
        expect(result).toBeNull();
      });

      it('should return null when result is undefined', async () => {
        mockPrismaService.$queryRawUnsafe.mockResolvedValue(undefined);

        const result = await datasource.findByCompanyEmail(validCompanyEmail);

        expect(result).toBeNull();
      });
    });

    // Negative Test Cases
    describe('Negative Cases', () => {
      it('should throw BadRequestException for empty company email', async () => {
        await expect(datasource.findByCompanyEmail('')).rejects.toThrow(
          BadRequestException
        );
        expect(prismaService.$queryRawUnsafe).not.toHaveBeenCalled();
      });

      it('should throw BadRequestException for null company email', async () => {
        await expect(datasource.findByCompanyEmail(null as any)).rejects.toThrow(
          BadRequestException
        );
        expect(prismaService.$queryRawUnsafe).not.toHaveBeenCalled();
      });

      it('should throw BadRequestException for undefined company email', async () => {
        await expect(datasource.findByCompanyEmail(undefined as any)).rejects.toThrow(
          BadRequestException
        );
        expect(prismaService.$queryRawUnsafe).not.toHaveBeenCalled();
      });

      it('should throw BadRequestException for non-string company email', async () => {
        await expect(datasource.findByCompanyEmail(123 as any)).rejects.toThrow(
          BadRequestException
        );
        expect(prismaService.$queryRawUnsafe).not.toHaveBeenCalled();
      });

      it('should throw BadRequestException for whitespace-only company email', async () => {
        await expect(datasource.findByCompanyEmail('   ')).rejects.toThrow(
          BadRequestException
        );
        expect(prismaService.$queryRawUnsafe).not.toHaveBeenCalled();
      });

      it('should throw InternalServerErrorException for database errors', async () => {
        const dbError = new Error('Database connection failed');
        mockPrismaService.$queryRawUnsafe.mockRejectedValue(dbError);

        await expect(datasource.findByCompanyEmail(validCompanyEmail)).rejects.toThrow(
          InternalServerErrorException
        );
        expect(prismaService.$queryRawUnsafe).toHaveBeenCalledWith(
          `SELECT * FROM company.sp_find_company_by_email($1)`,
          validCompanyEmail
        );
      });
    });

    // Edge Cases
    describe('Edge Cases', () => {
      it('should handle very long company email', async () => {
        const longEmail = 'a'.repeat(100) + '@company.com';
        mockPrismaService.$queryRawUnsafe.mockResolvedValue([mockDatabaseCompany]);

        const result = await datasource.findByCompanyEmail(longEmail);

        expect(prismaService.$queryRawUnsafe).toHaveBeenCalledWith(
          `SELECT * FROM company.sp_find_company_by_email($1)`,
          longEmail.toLowerCase()
        );
        expect(result).toBeInstanceOf(CompanyEntity);
      });

      it('should handle company email with special characters', async () => {
        const specialEmail = 'test+admin@test-company.co.uk';
        mockPrismaService.$queryRawUnsafe.mockResolvedValue([mockDatabaseCompany]);

        const result = await datasource.findByCompanyEmail(specialEmail);

        expect(prismaService.$queryRawUnsafe).toHaveBeenCalledWith(
          `SELECT * FROM company.sp_find_company_by_email($1)`,
          specialEmail
        );
        expect(result).toBeInstanceOf(CompanyEntity);
      });
    });
  });

  describe('findByUserEmail', () => {
    const validUserEmail = 'admin@testcompany.com';

    // Positive Test Cases
    describe('Positive Cases', () => {
      it('should return true when user email exists', async () => {
        mockPrismaService.$queryRawUnsafe.mockResolvedValue([{ count: 1 }]);

        const result = await datasource.findByUserEmail(validUserEmail);

        expect(prismaService.$queryRawUnsafe).toHaveBeenCalledWith(
          `SELECT COUNT(*) as count FROM public.user WHERE email = $1`,
          validUserEmail.toLowerCase()
        );
        expect(result).toBe(true);
      });

      it('should return false when user email does not exist', async () => {
        mockPrismaService.$queryRawUnsafe.mockResolvedValue([{ count: 0 }]);

        const result = await datasource.findByUserEmail('nonexistent@example.com');

        expect(prismaService.$queryRawUnsafe).toHaveBeenCalledWith(
          `SELECT COUNT(*) as count FROM public.user WHERE email = $1`,
          'nonexistent@example.com'
        );
        expect(result).toBe(false);
      });

      it('should handle email case insensitivity', async () => {
        const uppercaseEmail = 'ADMIN@TESTCOMPANY.COM';
        mockPrismaService.$queryRawUnsafe.mockResolvedValue([{ count: 1 }]);

        const result = await datasource.findByUserEmail(uppercaseEmail);

        expect(prismaService.$queryRawUnsafe).toHaveBeenCalledWith(
          `SELECT COUNT(*) as count FROM public.user WHERE email = $1`,
          'admin@testcompany.com' // Should be lowercased
        );
        expect(result).toBe(true);
      });

      it('should handle email with leading/trailing spaces', async () => {
        const emailWithSpaces = '  admin@testcompany.com  ';
        mockPrismaService.$queryRawUnsafe.mockResolvedValue([{ count: 1 }]);

        const result = await datasource.findByUserEmail(emailWithSpaces);

        expect(prismaService.$queryRawUnsafe).toHaveBeenCalledWith(
          `SELECT COUNT(*) as count FROM public.user WHERE email = $1`,
          'admin@testcompany.com' // Should be trimmed and lowercased
        );
        expect(result).toBe(true);
      });

      it('should return false when result is undefined', async () => {
        mockPrismaService.$queryRawUnsafe.mockResolvedValue(undefined);

        const result = await datasource.findByUserEmail(validUserEmail);

        expect(result).toBe(false);
      });

      it('should return false when result is empty array', async () => {
        mockPrismaService.$queryRawUnsafe.mockResolvedValue([]);

        const result = await datasource.findByUserEmail(validUserEmail);

        expect(result).toBe(false);
      });
    });

    // Negative Test Cases
    describe('Negative Cases', () => {
      it('should throw BadRequestException for empty user email', async () => {
        await expect(datasource.findByUserEmail('')).rejects.toThrow(
          BadRequestException
        );
        expect(prismaService.$queryRawUnsafe).not.toHaveBeenCalled();
      });

      it('should throw BadRequestException for null user email', async () => {
        await expect(datasource.findByUserEmail(null as any)).rejects.toThrow(
          BadRequestException
        );
        expect(prismaService.$queryRawUnsafe).not.toHaveBeenCalled();
      });

      it('should throw BadRequestException for undefined user email', async () => {
        await expect(datasource.findByUserEmail(undefined as any)).rejects.toThrow(
          BadRequestException
        );
        expect(prismaService.$queryRawUnsafe).not.toHaveBeenCalled();
      });

      it('should throw BadRequestException for non-string user email', async () => {
        await expect(datasource.findByUserEmail(123 as any)).rejects.toThrow(
          BadRequestException
        );
        expect(prismaService.$queryRawUnsafe).not.toHaveBeenCalled();
      });

      it('should throw BadRequestException for whitespace-only user email', async () => {
        await expect(datasource.findByUserEmail('   ')).rejects.toThrow(
          BadRequestException
        );
        expect(prismaService.$queryRawUnsafe).not.toHaveBeenCalled();
      });

      it('should throw InternalServerErrorException for database errors', async () => {
        const dbError = new Error('Database connection failed');
        mockPrismaService.$queryRawUnsafe.mockRejectedValue(dbError);

        await expect(datasource.findByUserEmail(validUserEmail)).rejects.toThrow(
          InternalServerErrorException
        );
        expect(prismaService.$queryRawUnsafe).toHaveBeenCalledWith(
          `SELECT COUNT(*) as count FROM public.user WHERE email = $1`,
          validUserEmail.toLowerCase()
        );
      });
    });

    // Edge Cases
    describe('Edge Cases', () => {
      it('should handle very long user email', async () => {
        const longEmail = 'a'.repeat(100) + '@testcompany.com';
        mockPrismaService.$queryRawUnsafe.mockResolvedValue([{ count: 1 }]);

        const result = await datasource.findByUserEmail(longEmail);

        expect(prismaService.$queryRawUnsafe).toHaveBeenCalledWith(
          `SELECT COUNT(*) as count FROM public.user WHERE email = $1`,
          longEmail.toLowerCase()
        );
        expect(result).toBe(true);
      });

      it('should handle user email with special characters', async () => {
        const specialEmail = 'admin+test@test-company.co.uk';
        mockPrismaService.$queryRawUnsafe.mockResolvedValue([{ count: 1 }]);

        const result = await datasource.findByUserEmail(specialEmail);

        expect(prismaService.$queryRawUnsafe).toHaveBeenCalledWith(
          `SELECT COUNT(*) as count FROM public.user WHERE email = $1`,
          specialEmail
        );
        expect(result).toBe(true);
      });

      it('should handle multiple count results (should take first)', async () => {
        mockPrismaService.$queryRawUnsafe.mockResolvedValue([
          { count: 2 },
          { count: 3 },
        ]);

        const result = await datasource.findByUserEmail(validUserEmail);

        expect(result).toBe(true); // Should take first result
      });
    });
  });

  describe('create', () => {
    const validCompanyEntity = new CompanyEntity(
      'Test Company',
      'test@company.com',
      '+1234567890',
      'https://testcompany.com',
      'https://testcompany.com/logo.png',
      'Admin User',
      'admin@testcompany.com',
      'hashedpassword123',
      '+0987654321',
      30
    );

    // Positive Test Cases
    describe('Positive Cases', () => {
      it('should create company successfully', async () => {
        const mockDbResult = [{ company_id: 'company-123', user_id: 'admin-123' }];
        mockPrismaService.$queryRawUnsafe.mockResolvedValue(mockDbResult);

        const result = await datasource.create(validCompanyEntity);

        expect(prismaService.$queryRawUnsafe).toHaveBeenCalledWith(
          `SELECT * FROM company.sp_register_company($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::integer)`,
          expect.any(String), // company_nm
          expect.any(String), // company_email
          expect.any(String), // company_phone
          expect.any(String), // domain_url
          expect.any(String), // logo_url
          expect.any(String), // admin_full_nm
          expect.any(String), // admin_email
          expect.any(String), // admin_passwd_hash
          expect.any(String), // admin_phone
          expect.any(Number)  // trial_days
        );
        expect(result).toBeInstanceOf(CompanyEntity);
        expect(result.company_id).toBe('company-123');
        expect(result.admin_id).toBe('admin-123');
        expect(result.company_nm).toBe(validCompanyEntity.company_nm);
        expect(result.company_email).toBe(validCompanyEntity.company_email);
      });

      it('should create company with minimal fields', async () => {
        const minimalCompanyEntity = new CompanyEntity(
          'Test Company',
          'test@company.com',
          '+1234567890',
          'https://testcompany.com',
          'https://testcompany.com/logo.png',
          'Admin User',
          'admin@testcompany.com',
          'hashedpassword123'
        );

        const mockDbResult = [{ company_id: 'company-123', user_id: 'admin-123' }];
        mockPrismaService.$queryRawUnsafe.mockResolvedValue(mockDbResult);

        const result = await datasource.create(minimalCompanyEntity);

        expect(prismaService.$queryRawUnsafe).toHaveBeenCalled();
        expect(result).toBeInstanceOf(CompanyEntity);
        expect(result.company_id).toBe('company-123');
        expect(result.admin_id).toBe('admin-123');
        expect(result.company_nm).toBe(minimalCompanyEntity.company_nm);
        expect(result.company_email).toBe(minimalCompanyEntity.company_email);
      });
    });

    // Negative Test Cases
    describe('Negative Cases', () => {
      it('should throw BadRequestException for null company data', async () => {
        await expect(datasource.create(null as any)).rejects.toThrow(
          BadRequestException
        );
        expect(prismaService.$queryRawUnsafe).not.toHaveBeenCalled();
      });

      it('should throw BadRequestException for undefined company data', async () => {
        await expect(datasource.create(undefined as any)).rejects.toThrow(
          BadRequestException
        );
        expect(prismaService.$queryRawUnsafe).not.toHaveBeenCalled();
      });

      it('should throw BadRequestException for empty company_nm', async () => {
        const invalidCompany = new CompanyEntity(
          '', // Empty company_nm
          'test@company.com',
          '+1234567890',
          'https://testcompany.com',
          'https://testcompany.com/logo.png',
          'Admin User',
          'admin@testcompany.com',
          'hashedpassword123',
          '+0987654321',
          30
        );

        await expect(datasource.create(invalidCompany)).rejects.toThrow(
          BadRequestException
        );
        expect(prismaService.$queryRawUnsafe).not.toHaveBeenCalled();
      });

      it('should throw BadRequestException for empty company_email', async () => {
        const invalidCompany = new CompanyEntity(
          'Test Company',
          '', // Empty company_email
          '+1234567890',
          'https://testcompany.com',
          'https://testcompany.com/logo.png',
          'Admin User',
          'admin@testcompany.com',
          'hashedpassword123',
          '+0987654321',
          30
        );

        await expect(datasource.create(invalidCompany)).rejects.toThrow(
          BadRequestException
        );
        expect(prismaService.$queryRawUnsafe).not.toHaveBeenCalled();
      });

      it('should throw InternalServerErrorException for database errors', async () => {
        const dbError = new Error('Database constraint violation');
        mockPrismaService.$queryRawUnsafe.mockRejectedValue(dbError);

        await expect(datasource.create(validCompanyEntity)).rejects.toThrow(
          InternalServerErrorException
        );
        expect(prismaService.$queryRawUnsafe).toHaveBeenCalled();
      });
    });

    // Edge Cases
    describe('Edge Cases', () => {
      it('should handle company with undefined optional fields', async () => {
        const companyWithUndefinedOptionals = new CompanyEntity(
          'Test Company',
          'test@company.com',
          '+1234567890',
          'https://testcompany.com',
          'https://testcompany.com/logo.png',
          'Admin User',
          'admin@testcompany.com',
          'hashedpassword123',
          undefined, // admin_phone
          undefined  // trial_days
        );

        const mockDbResult = [{ company_id: 'company-123', user_id: 'admin-123' }];
        mockPrismaService.$queryRawUnsafe.mockResolvedValue(mockDbResult);

        const result = await datasource.create(companyWithUndefinedOptionals);

        expect(prismaService.$queryRawUnsafe).toHaveBeenCalled();
        expect(result).toBeInstanceOf(CompanyEntity);
        expect(result.company_id).toBe('company-123');
        expect(result.admin_id).toBe('admin-123');
        expect(result.company_nm).toBe(companyWithUndefinedOptionals.company_nm);
        expect(result.company_email).toBe(companyWithUndefinedOptionals.company_email);
      });

      it('should handle company with special characters', async () => {
        const companyWithSpecialChars = new CompanyEntity(
          'Test & Company™',
          'test+admin@company.co.uk',
          '+44-123-456-7890',
          'https://test-company.co.uk',
          'https://test-company.co.uk/logo.png',
          'Admin O\'Connor',
          'admin+test@company.co.uk',
          'hashedpassword123',
          '+44-987-654-3210',
          30
        );

        const mockDbResult = [{ company_id: 'company-123', user_id: 'admin-123' }];
        mockPrismaService.$queryRawUnsafe.mockResolvedValue(mockDbResult);

        const result = await datasource.create(companyWithSpecialChars);

        expect(prismaService.$queryRawUnsafe).toHaveBeenCalled();
        expect(result).toBeInstanceOf(CompanyEntity);
        expect(result.company_id).toBe('company-123');
        expect(result.admin_id).toBe('admin-123');
        expect(result.company_nm).toBe(companyWithSpecialChars.company_nm);
        expect(result.company_email).toBe(companyWithSpecialChars.company_email);
      });

      it('should handle empty result from database', async () => {
        mockPrismaService.$queryRawUnsafe.mockResolvedValue([]);

        await expect(datasource.create(validCompanyEntity)).rejects.toThrow(
          InternalServerErrorException
        );
        expect(prismaService.$queryRawUnsafe).toHaveBeenCalled();
      });
    });
  });

  describe('Datasource Initialization', () => {
    it('should be defined', () => {
      expect(datasource).toBeDefined();
    });

    it('should have prismaService injected', () => {
      expect(prismaService).toBeDefined();
    });
  });
});
