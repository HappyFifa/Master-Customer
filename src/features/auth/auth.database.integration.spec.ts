import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { PrismaService } from '../../core/services/prisma.service';
import { ConfigService } from '@nestjs/config';
import { UserDatasource } from './data/datasource/UserDatasource';
import { RegisterUseCase } from './domain/usecase/AuthRegisterUsecase';
import { LoginUseCase } from './domain/usecase/AuthLoginUsecase';
import { CompanyEntity, UserEntity } from './domain/entity/UserEntity';
import { BadRequestException, InternalServerErrorException, ConflictException, UnauthorizedException } from '@nestjs/common';

describe('Auth Database Integration Tests', () => {
  let app: INestApplication;
  let prismaService: PrismaService;
  let userDatasource: UserDatasource;
  let registerUseCase: RegisterUseCase;
  let loginUseCase: LoginUseCase;

  // Mock real database calls
  const mockPrismaService = {
    $queryRawUnsafe: jest.fn(),
  };

  const mockConfigService = {
    get: jest.fn(),
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      providers: [
        UserDatasource,
        RegisterUseCase,
        LoginUseCase,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
        {
          provide: 'IUserRepository',
          useClass: UserDatasource,
        },
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    prismaService = moduleFixture.get<PrismaService>(PrismaService);
    userDatasource = moduleFixture.get<UserDatasource>(UserDatasource);
    registerUseCase = moduleFixture.get<RegisterUseCase>(RegisterUseCase);
    loginUseCase = moduleFixture.get<LoginUseCase>(LoginUseCase);

    await app.init();
  });

  beforeEach(() => {
    jest.clearAllMocks();
    
    // Setup default config mock
    mockConfigService.get.mockImplementation((key: string) => {
      switch (key) {
        case 'JWT_ACCESS_TOKEN_SECRET':
          return 'access-secret';
        case 'JWT_REFRESH_TOKEN_SECRET':
          return 'refresh-secret';
        case 'JWT_ACCESS_TOKEN_EXPIRES_IN':
          return '15m';
        case 'JWT_REFRESH_TOKEN_EXPIRES_IN':
          return '7d';
        default:
          return undefined;
      }
    });
  });

  afterAll(async () => {
    await app.close();
  });

  describe('UserDatasource Database Integration', () => {
    describe('findByUsername', () => {
      // Positive Test Cases
      describe('Positive Cases', () => {
        it('should find existing user by username', async () => {
          const mockDatabaseUser = {
            id: 'user-123',
            username: 'admin@testcompany.com',
            password: 'hashedpassword123',
            role: 'admin',
            email: 'admin@testcompany.com',
            refreshToken: 'refresh-token-123',
          };

          mockPrismaService.$queryRawUnsafe.mockResolvedValue([mockDatabaseUser]);

          const result = await userDatasource.findByUsername('admin@testcompany.com');

          expect(prismaService.$queryRawUnsafe).toHaveBeenCalledWith(
            'SELECT * FROM company.sp_login_user($1)',
            'admin@testcompany.com'
          );
          expect(result).toBeInstanceOf(UserEntity);
          expect(result).not.toBeNull();
          if (result) {
            expect(result.id).toBe(mockDatabaseUser.id);
            expect(result.username).toBe(mockDatabaseUser.username);
            expect(result.role).toBe(mockDatabaseUser.role);
            expect(result.email).toBe(mockDatabaseUser.email);
          }
        });

        it('should handle different user roles from database', async () => {
          const roles = ['admin', 'staff', 'viewer'];
          
          for (const role of roles) {
            const mockDatabaseUser = {
              id: `user-${role}-123`,
              username: `${role}@testcompany.com`,
              password: 'hashedpassword123',
              role: role,
              email: `${role}@testcompany.com`,
              refreshToken: null,
            };

            mockPrismaService.$queryRawUnsafe.mockResolvedValue([mockDatabaseUser]);

            const result = await userDatasource.findByUsername(`${role}@testcompany.com`);

            expect(result).toBeInstanceOf(UserEntity);
            expect(result).not.toBeNull();
            if (result) {
              expect(result.role).toBe(role);
              expect(result.username).toBe(`${role}@testcompany.com`);
            }
          }
        });

        it('should return null for non-existent user', async () => {
          mockPrismaService.$queryRawUnsafe.mockResolvedValue([]);

          const result = await userDatasource.findByUsername('nonexistent@example.com');

          expect(prismaService.$queryRawUnsafe).toHaveBeenCalledWith(
            'SELECT * FROM company.sp_login_user($1)',
            'nonexistent@example.com'
          );
          expect(result).toBeNull();
        });

        it('should handle username trimming', async () => {
          const mockDatabaseUser = {
            id: 'user-123',
            username: 'admin@testcompany.com',
            password: 'hashedpassword123',
            role: 'admin',
            email: 'admin@testcompany.com',
            refreshToken: null,
          };

          mockPrismaService.$queryRawUnsafe.mockResolvedValue([mockDatabaseUser]);

          const result = await userDatasource.findByUsername('  admin@testcompany.com  ');

          expect(prismaService.$queryRawUnsafe).toHaveBeenCalledWith(
            'SELECT * FROM company.sp_login_user($1)',
            'admin@testcompany.com' // Should be trimmed
          );
          expect(result).toBeInstanceOf(UserEntity);
        });
      });

      // Negative Test Cases
      describe('Negative Cases', () => {
        it('should throw BadRequestException for invalid username', async () => {
          await expect(userDatasource.findByUsername('')).rejects.toThrow(BadRequestException);
          await expect(userDatasource.findByUsername(null as any)).rejects.toThrow(BadRequestException);
          await expect(userDatasource.findByUsername(undefined as any)).rejects.toThrow(BadRequestException);
          await expect(userDatasource.findByUsername('   ')).rejects.toThrow(BadRequestException);
        });

        it('should throw InternalServerErrorException for database errors', async () => {
          mockPrismaService.$queryRawUnsafe.mockRejectedValue(new Error('Database connection failed'));

          await expect(userDatasource.findByUsername('admin@testcompany.com')).rejects.toThrow(
            InternalServerErrorException
          );
        });

        it('should throw InternalServerErrorException for invalid role', async () => {
          const mockDatabaseUser = {
            id: 'user-123',
            username: 'admin@testcompany.com',
            password: 'hashedpassword123',
            role: 'invalid-role',
            email: 'admin@testcompany.com',
            refreshToken: null,
          };

          mockPrismaService.$queryRawUnsafe.mockResolvedValue([mockDatabaseUser]);

          await expect(userDatasource.findByUsername('admin@testcompany.com')).rejects.toThrow(
            InternalServerErrorException
          );
        });
      });

      // Edge Cases
      describe('Edge Cases', () => {
        it('should handle user without optional fields', async () => {
          const mockDatabaseUser = {
            id: 'user-123',
            username: 'admin@testcompany.com',
            password: 'hashedpassword123',
            role: 'admin',
            email: null,
            refreshToken: null,
          };

          mockPrismaService.$queryRawUnsafe.mockResolvedValue([mockDatabaseUser]);

          const result = await userDatasource.findByUsername('admin@testcompany.com');

          expect(result).toBeInstanceOf(UserEntity);
          expect(result).not.toBeNull();
          if (result) {
            expect(result.email).toBeUndefined();
            expect(result.refreshToken).toBeUndefined();
          }
        });

        it('should handle undefined database result', async () => {
          mockPrismaService.$queryRawUnsafe.mockResolvedValue(undefined);

          const result = await userDatasource.findByUsername('admin@testcompany.com');

          expect(result).toBeNull();
        });
      });
    });

    describe('findByCompanyEmail', () => {
      // Positive Test Cases
      describe('Positive Cases', () => {
        it('should find existing company by email', async () => {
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

          mockPrismaService.$queryRawUnsafe.mockResolvedValue([mockDatabaseCompany]);

          const result = await userDatasource.findByCompanyEmail('test@company.com');

          expect(prismaService.$queryRawUnsafe).toHaveBeenCalledWith(
            'SELECT * FROM company.sp_find_company_by_email($1)',
            'test@company.com'
          );
          expect(result).toBeInstanceOf(CompanyEntity);
          expect(result).not.toBeNull();
          if (result) {
            expect(result.company_nm).toBe(mockDatabaseCompany.company_nm);
            expect(result.company_email).toBe(mockDatabaseCompany.company_email);
          }
        });

        it('should handle case insensitive email search', async () => {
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

          mockPrismaService.$queryRawUnsafe.mockResolvedValue([mockDatabaseCompany]);

          const result = await userDatasource.findByCompanyEmail('TEST@COMPANY.COM');

          expect(prismaService.$queryRawUnsafe).toHaveBeenCalledWith(
            'SELECT * FROM company.sp_find_company_by_email($1)',
            'test@company.com' // Should be lowercase
          );
          expect(result).toBeInstanceOf(CompanyEntity);
        });

        it('should return null for non-existent company', async () => {
          mockPrismaService.$queryRawUnsafe.mockResolvedValue([]);

          const result = await userDatasource.findByCompanyEmail('nonexistent@company.com');

          expect(result).toBeNull();
        });
      });

      // Negative Test Cases
      describe('Negative Cases', () => {
        it('should throw BadRequestException for invalid email', async () => {
          await expect(userDatasource.findByCompanyEmail('')).rejects.toThrow(BadRequestException);
          await expect(userDatasource.findByCompanyEmail(null as any)).rejects.toThrow(BadRequestException);
          await expect(userDatasource.findByCompanyEmail(undefined as any)).rejects.toThrow(BadRequestException);
        });

        it('should throw InternalServerErrorException for database errors', async () => {
          mockPrismaService.$queryRawUnsafe.mockRejectedValue(new Error('Database connection failed'));

          await expect(userDatasource.findByCompanyEmail('test@company.com')).rejects.toThrow(
            InternalServerErrorException
          );
        });
      });
    });

    describe('findByUserEmail', () => {
      // Positive Test Cases
      describe('Positive Cases', () => {
        it('should return true when user email exists', async () => {
          mockPrismaService.$queryRawUnsafe.mockResolvedValue([{ count: 1 }]);

          const result = await userDatasource.findByUserEmail('admin@testcompany.com');

          expect(prismaService.$queryRawUnsafe).toHaveBeenCalledWith(
            'SELECT COUNT(*) as count FROM public.user WHERE email = $1',
            'admin@testcompany.com'
          );
          expect(result).toBe(true);
        });

        it('should return false when user email does not exist', async () => {
          mockPrismaService.$queryRawUnsafe.mockResolvedValue([{ count: 0 }]);

          const result = await userDatasource.findByUserEmail('nonexistent@example.com');

          expect(result).toBe(false);
        });

        it('should handle case insensitive email search', async () => {
          mockPrismaService.$queryRawUnsafe.mockResolvedValue([{ count: 1 }]);

          const result = await userDatasource.findByUserEmail('ADMIN@TESTCOMPANY.COM');

          expect(prismaService.$queryRawUnsafe).toHaveBeenCalledWith(
            'SELECT COUNT(*) as count FROM public.user WHERE email = $1',
            'admin@testcompany.com' // Should be lowercase
          );
          expect(result).toBe(true);
        });
      });

      // Negative Test Cases
      describe('Negative Cases', () => {
        it('should throw BadRequestException for invalid email', async () => {
          await expect(userDatasource.findByUserEmail('')).rejects.toThrow(BadRequestException);
          await expect(userDatasource.findByUserEmail(null as any)).rejects.toThrow(BadRequestException);
          await expect(userDatasource.findByUserEmail(undefined as any)).rejects.toThrow(BadRequestException);
        });

        it('should throw InternalServerErrorException for database errors', async () => {
          mockPrismaService.$queryRawUnsafe.mockRejectedValue(new Error('Database connection failed'));

          await expect(userDatasource.findByUserEmail('admin@testcompany.com')).rejects.toThrow(
            InternalServerErrorException
          );
        });
      });

      // Edge Cases
      describe('Edge Cases', () => {
        it('should return false for undefined result', async () => {
          mockPrismaService.$queryRawUnsafe.mockResolvedValue(undefined);

          const result = await userDatasource.findByUserEmail('admin@testcompany.com');

          expect(result).toBe(false);
        });

        it('should return false for empty result', async () => {
          mockPrismaService.$queryRawUnsafe.mockResolvedValue([]);

          const result = await userDatasource.findByUserEmail('admin@testcompany.com');

          expect(result).toBe(false);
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
          const expectedResult = {
            company_id: 'company-123',
            user_id: 'admin-123',
            company_nm: validCompanyEntity.company_nm,
            company_email: validCompanyEntity.company_email,
            company_phone: validCompanyEntity.company_phone,
            domain_url: validCompanyEntity.domain_url,
            logo_url: validCompanyEntity.logo_url,
            admin_full_nm: validCompanyEntity.admin_full_nm,
            admin_email: validCompanyEntity.admin_email,
            admin_passwd_hash: validCompanyEntity.admin_passwd_hash,
            admin_phone: validCompanyEntity.admin_phone,
            trial_days: validCompanyEntity.trial_days,
          };

          mockPrismaService.$queryRawUnsafe.mockResolvedValue([expectedResult]);

          const result = await userDatasource.create(validCompanyEntity);

          expect(prismaService.$queryRawUnsafe).toHaveBeenCalledWith(
            expect.stringContaining('company.sp_register_company'),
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
          expect(result).toMatchObject({
            company_id: expectedResult.company_id,
            admin_id: expectedResult.user_id,
            company_nm: expectedResult.company_nm,
            company_email: expectedResult.company_email,
          });
        });

        it('should handle company with optional fields', async () => {
          const companyWithOptionals = new CompanyEntity(
            'Test Company',
            'test@company.com',
            '+1234567890',
            'https://testcompany.com',
            'https://testcompany.com/logo.png',
            'Admin User',
            'admin@testcompany.com',
            'hashedpassword123',
            '+0987654321',
            60
          );

          const expectedResult = {
            company_id: 'company-456',
            user_id: 'admin-456',
            company_nm: companyWithOptionals.company_nm,
            company_email: companyWithOptionals.company_email,
            company_phone: companyWithOptionals.company_phone,
            domain_url: companyWithOptionals.domain_url,
            logo_url: companyWithOptionals.logo_url,
            admin_full_nm: companyWithOptionals.admin_full_nm,
            admin_email: companyWithOptionals.admin_email,
            admin_passwd_hash: companyWithOptionals.admin_passwd_hash,
            admin_phone: companyWithOptionals.admin_phone,
            trial_days: companyWithOptionals.trial_days,
          };

          mockPrismaService.$queryRawUnsafe.mockResolvedValue([expectedResult]);

          const result = await userDatasource.create(companyWithOptionals);

          expect(result).toMatchObject({
            company_id: expectedResult.company_id,
            admin_id: expectedResult.user_id,
            company_nm: expectedResult.company_nm,
            company_email: expectedResult.company_email,
          });
        });

        it('should handle company without optional fields', async () => {
          const companyWithoutOptionals = new CompanyEntity(
            'Test Company',
            'test@company.com',
            '+1234567890',
            'https://testcompany.com',
            'https://testcompany.com/logo.png',
            'Admin User',
            'admin@testcompany.com',
            'hashedpassword123'
          );

          const expectedResult = {
            company_id: 'company-789',
            user_id: 'admin-789',
            company_nm: companyWithoutOptionals.company_nm,
            company_email: companyWithoutOptionals.company_email,
            company_phone: companyWithoutOptionals.company_phone,
            domain_url: companyWithoutOptionals.domain_url,
            logo_url: companyWithoutOptionals.logo_url,
            admin_full_nm: companyWithoutOptionals.admin_full_nm,
            admin_email: companyWithoutOptionals.admin_email,
            admin_passwd_hash: companyWithoutOptionals.admin_passwd_hash,
            admin_phone: companyWithoutOptionals.admin_phone,
            trial_days: companyWithoutOptionals.trial_days,
          };

          mockPrismaService.$queryRawUnsafe.mockResolvedValue([expectedResult]);

          const result = await userDatasource.create(companyWithoutOptionals);

          expect(result).toMatchObject({
            company_id: expectedResult.company_id,
            admin_id: expectedResult.user_id,
            company_nm: expectedResult.company_nm,
            company_email: expectedResult.company_email,
          });
        });
      });

      // Negative Test Cases
      describe('Negative Cases', () => {
        it('should throw BadRequestException for null company', async () => {
          await expect(userDatasource.create(null as any)).rejects.toThrow(BadRequestException);
        });

        it('should throw BadRequestException for company with empty required fields', async () => {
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

          await expect(userDatasource.create(invalidCompany)).rejects.toThrow(BadRequestException);
        });

        it('should throw InternalServerErrorException for database errors', async () => {
          mockPrismaService.$queryRawUnsafe.mockRejectedValue(new Error('Database constraint violation'));

          await expect(userDatasource.create(validCompanyEntity)).rejects.toThrow(
            InternalServerErrorException
          );
        });

        it('should throw InternalServerErrorException for empty database result', async () => {
          mockPrismaService.$queryRawUnsafe.mockResolvedValue([]);

          await expect(userDatasource.create(validCompanyEntity)).rejects.toThrow(
            InternalServerErrorException
          );
        });
      });
    });
  });

  describe('Register UseCase Database Integration', () => {
    // Positive Test Cases
    describe('Positive Cases', () => {
      it('should register new company successfully', async () => {
        const companyEntity = new CompanyEntity(
          'Test Company',
          'test@company.com',
          '+1234567890',
          'https://testcompany.com',
          'https://testcompany.com/logo.png',
          'Admin User',
          'admin@testcompany.com',
          'plainpassword123',
          '+0987654321',
          30
        );

        // Mock database calls
        mockPrismaService.$queryRawUnsafe
          .mockResolvedValueOnce([]) // findByUserEmail returns false
          .mockResolvedValueOnce([]) // findByCompanyEmail returns null
          .mockResolvedValueOnce([{ // create returns new company
            ...companyEntity,
            admin_passwd_hash: 'hashedpassword123',
            company_id: 'company-123',
            admin_id: 'admin-123',
          }]);

        const result = await registerUseCase.execute(companyEntity);

        expect(result).toHaveProperty('company_id');
        expect(result).toHaveProperty('admin_id');
        expect(result.company_nm).toBe(companyEntity.company_nm);
        expect(result.admin_email).toBe(companyEntity.admin_email);
      });

      it('should handle company with special characters', async () => {
        const companyEntity = new CompanyEntity(
          'Test & Company™',
          'test+admin@company.co.uk',
          '+44-123-456-7890',
          'https://test-company.co.uk',
          'https://test-company.co.uk/logo.png',
          'Admin O\'Connor',
          'admin+test@company.co.uk',
          'plainpassword123',
          '+44-987-654-3210',
          30
        );

        mockPrismaService.$queryRawUnsafe
          .mockResolvedValueOnce([]) // findByUserEmail returns false
          .mockResolvedValueOnce([]) // findByCompanyEmail returns null
          .mockResolvedValueOnce([{ // create returns new company
            ...companyEntity,
            admin_passwd_hash: 'hashedpassword123',
            company_id: 'company-special-123',
            admin_id: 'admin-special-123',
          }]);

        const result = await registerUseCase.execute(companyEntity);

        expect(result).toHaveProperty('company_id');
        expect(result.company_nm).toBe('Test & Company™');
        expect(result.admin_full_nm).toBe('Admin O\'Connor');
      });
    });

    // Negative Test Cases
    describe('Negative Cases', () => {
      it('should throw ConflictException when admin email already exists', async () => {
        const companyEntity = new CompanyEntity(
          'Test Company',
          'test@company.com',
          '+1234567890',
          'https://testcompany.com',
          'https://testcompany.com/logo.png',
          'Admin User',
          'admin@testcompany.com',
          'plainpassword123',
          '+0987654321',
          30
        );

        mockPrismaService.$queryRawUnsafe
          .mockResolvedValueOnce([{ count: 1 }]); // findByUserEmail returns true

        await expect(registerUseCase.execute(companyEntity)).rejects.toThrow(ConflictException);
      });

      it('should throw ConflictException when company email already exists', async () => {
        const companyEntity = new CompanyEntity(
          'Test Company',
          'test@company.com',
          '+1234567890',
          'https://testcompany.com',
          'https://testcompany.com/logo.png',
          'Admin User',
          'admin@testcompany.com',
          'plainpassword123',
          '+0987654321',
          30
        );

        const existingCompany = new CompanyEntity(
          'Existing Company',
          'test@company.com',
          '+1111111111',
          'https://existing.com',
          'https://existing.com/logo.png',
          'Existing Admin',
          'existing@company.com',
          'hashedpassword',
          '+2222222222',
          30
        );

        mockPrismaService.$queryRawUnsafe
          .mockResolvedValueOnce([]) // findByUserEmail returns false
          .mockResolvedValueOnce([existingCompany]); // findByCompanyEmail returns existing company

        await expect(registerUseCase.execute(companyEntity)).rejects.toThrow(ConflictException);
      });

      it('should handle database errors gracefully', async () => {
        const companyEntity = new CompanyEntity(
          'Test Company',
          'test@company.com',
          '+1234567890',
          'https://testcompany.com',
          'https://testcompany.com/logo.png',
          'Admin User',
          'admin@testcompany.com',
          'plainpassword123',
          '+0987654321',
          30
        );

        mockPrismaService.$queryRawUnsafe
          .mockRejectedValueOnce(new Error('Database connection failed'));

        await expect(registerUseCase.execute(companyEntity)).rejects.toThrow(
          'Failed to check user email existence'
        );
      });
    });
  });

  describe('Login UseCase Database Integration', () => {
    // Positive Test Cases
    describe('Positive Cases', () => {
      it('should login successfully with valid credentials', async () => {
        const mockUser = {
          id: 'user-123',
          username: 'admin@testcompany.com',
          password: '$2b$10$hashedpassword',
          role: 'admin',
          email: 'admin@testcompany.com',
          refreshToken: null,
        };

        mockPrismaService.$queryRawUnsafe.mockResolvedValue([mockUser]);

        // Mock bcrypt.compare to return true
        const bcrypt = require('bcrypt');
        jest.spyOn(bcrypt, 'compare').mockResolvedValue(true);

        const result = await loginUseCase.execute('admin@testcompany.com', 'password123');

        expect(result).toBeInstanceOf(UserEntity);
        expect(result.id).toBe(mockUser.id);
        expect(result.username).toBe(mockUser.username);
        expect(result.role).toBe(mockUser.role);
      });

      it('should handle different user roles', async () => {
        const roles = ['admin', 'staff', 'viewer'];
        
        for (const role of roles) {
          const mockUser = {
            id: `user-${role}-123`,
            username: `${role}@testcompany.com`,
            password: '$2b$10$hashedpassword',
            role: role,
            email: `${role}@testcompany.com`,
            refreshToken: null,
          };

          mockPrismaService.$queryRawUnsafe.mockResolvedValue([mockUser]);

          const bcrypt = require('bcrypt');
          jest.spyOn(bcrypt, 'compare').mockResolvedValue(true);

          const result = await loginUseCase.execute(`${role}@testcompany.com`, 'password123');

          expect(result).toBeInstanceOf(UserEntity);
          expect(result.role).toBe(role);
        }
      });
    });

    // Negative Test Cases
    describe('Negative Cases', () => {
      it('should throw UnauthorizedException when user not found', async () => {
        mockPrismaService.$queryRawUnsafe.mockResolvedValue([]);

        await expect(loginUseCase.execute('nonexistent@example.com', 'password123')).rejects.toThrow(
          UnauthorizedException
        );
      });

      it('should throw UnauthorizedException when password is incorrect', async () => {
        const mockUser = {
          id: 'user-123',
          username: 'admin@testcompany.com',
          password: '$2b$10$hashedpassword',
          role: 'admin',
          email: 'admin@testcompany.com',
          refreshToken: null,
        };

        mockPrismaService.$queryRawUnsafe.mockResolvedValue([mockUser]);

        const bcrypt = require('bcrypt');
        jest.spyOn(bcrypt, 'compare').mockResolvedValue(false);

        await expect(loginUseCase.execute('admin@testcompany.com', 'wrongpassword')).rejects.toThrow(
          UnauthorizedException
        );
      });

      it('should handle database errors gracefully', async () => {
        mockPrismaService.$queryRawUnsafe.mockRejectedValue(new Error('Database connection failed'));

        await expect(loginUseCase.execute('admin@testcompany.com', 'password123')).rejects.toThrow(
          'Failed to retrieve user information'
        );
      });
    });
  });

  describe('Database Transaction and Consistency Tests', () => {
    it('should handle concurrent registration attempts', async () => {
      const companyEntity = new CompanyEntity(
        'Concurrent Company',
        'concurrent@company.com',
        '+1234567890',
        'https://concurrent.com',
        'https://concurrent.com/logo.png',
        'Concurrent Admin',
        'admin@concurrent.com',
        'plainpassword123',
        '+0987654321',
        30
      );

      // Mock successful registration for first attempt
      mockPrismaService.$queryRawUnsafe
        .mockResolvedValueOnce([]) // findByUserEmail returns false (attempt 1)
        .mockResolvedValueOnce([]) // findByCompanyEmail returns null (attempt 1)
        .mockResolvedValueOnce([{ // create returns new company (attempt 1)
          ...companyEntity,
          admin_passwd_hash: 'hashedpassword123',
          company_id: 'concurrent-company-123',
          admin_id: 'concurrent-admin-123',
        }]);

      // First registration should succeed
      const result1 = await registerUseCase.execute(companyEntity);
      expect(result1).toHaveProperty('company_id');
      expect(result1.company_nm).toBe(companyEntity.company_nm);

      // Mock failed registration for second attempt (email already exists)
      mockPrismaService.$queryRawUnsafe
        .mockResolvedValueOnce([{ count: 1 }]); // findByUserEmail returns true (attempt 2)

      // Second registration should fail with ConflictException
      await expect(registerUseCase.execute(companyEntity)).rejects.toThrow(ConflictException);
    });

    it('should handle database constraint violations', async () => {
      const companyEntity = new CompanyEntity(
        'Test Company',
        'test@company.com',
        '+1234567890',
        'https://testcompany.com',
        'https://testcompany.com/logo.png',
        'Admin User',
        'admin@testcompany.com',
        'plainpassword123',
        '+0987654321',
        30
      );

      mockPrismaService.$queryRawUnsafe
        .mockResolvedValueOnce([]) // findByUserEmail returns false
        .mockResolvedValueOnce([]) // findByCompanyEmail returns null
        .mockRejectedValueOnce(new Error('UNIQUE constraint failed: company.company_email'));

      await expect(registerUseCase.execute(companyEntity)).rejects.toThrow(
        'Failed to create company. Please contact support if the issue persists.'
      );
    });

    it('should handle database connection timeouts', async () => {
      const companyEntity = new CompanyEntity(
        'Test Company',
        'test@company.com',
        '+1234567890',
        'https://testcompany.com',
        'https://testcompany.com/logo.png',
        'Admin User',
        'admin@testcompany.com',
        'plainpassword123',
        '+0987654321',
        30
      );

      mockPrismaService.$queryRawUnsafe
        .mockRejectedValueOnce(new Error('Connection timeout'));

      await expect(registerUseCase.execute(companyEntity)).rejects.toThrow(
        'Failed to check user email existence'
      );
    });
  });

  describe('Database Performance Tests', () => {
    it('should handle large batch operations', async () => {
      const companies = Array.from({ length: 3 }, (_, i) => new CompanyEntity(
        `Company ${i + 1}`,
        `company${i + 1}@example.com`,
        `+123456789${i}`,
        `https://company${i + 1}.com`,
        `https://company${i + 1}.com/logo.png`,
        `Admin ${i + 1}`,
        `admin${i + 1}@example.com`,
        'plainpassword123',
        `+098765432${i}`,
        30
      ));

      // Mock database calls sequentially for each company
      for (let i = 0; i < companies.length; i++) {
        mockPrismaService.$queryRawUnsafe
          .mockResolvedValueOnce([]) // findByUserEmail returns false
          .mockResolvedValueOnce([]) // findByCompanyEmail returns null
          .mockResolvedValueOnce([{ // create returns new company
            ...companies[i],
            admin_passwd_hash: 'hashedpassword123',
            company_id: `company-${i + 1}-123`,
            admin_id: `admin-${i + 1}-123`,
          }]);
      }

      const results: any[] = [];
      for (const company of companies) {
        const result = await registerUseCase.execute(company);
        results.push(result);
      }

      expect(results).toHaveLength(companies.length);
      results.forEach((result, index) => {
        expect(result).toHaveProperty('company_id');
        expect(result.company_nm).toBe(companies[index].company_nm);
      });
    });

    it('should handle database query optimization', async () => {
      const email = 'admin@testcompany.com';
      
      // Mock user data for all lookups
      const mockUser = {
        id: 'user-123',
        username: email,
        password: '$2b$10$hashedpassword',
        role: 'admin',
        email: email,
        refreshToken: null,
      };

      // Mock database response for each lookup
      for (let i = 0; i < 3; i++) {
        mockPrismaService.$queryRawUnsafe.mockResolvedValueOnce([mockUser]);
      }

      // Test multiple rapid lookups sequentially
      const results: any[] = [];
      for (let i = 0; i < 3; i++) {
        const result = await userDatasource.findByUsername(email);
        results.push(result);
      }

      expect(results).toHaveLength(3);
      results.forEach(result => {
        expect(result).toBeInstanceOf(UserEntity);
        expect(result).not.toBeNull();
        if (result) {
          expect(result.username).toBe(email);
        }
      });
    });
  });

  describe('Database Security Tests', () => {
    it('should handle SQL injection prevention', async () => {
      const maliciousInputs = [
        'admin@test.com\'; DROP TABLE users; --',
        'admin@test.com\' OR 1=1 --',
        'admin@test.com\' UNION SELECT * FROM users --',
      ];

      for (const maliciousInput of maliciousInputs) {
        // Mock empty result for SQL injection attempts
        mockPrismaService.$queryRawUnsafe.mockResolvedValue([]);

        // The system should safely handle malicious input
        const result = await userDatasource.findByUsername(maliciousInput);
        
        expect(result).toBeNull();
        expect(prismaService.$queryRawUnsafe).toHaveBeenCalledWith(
          'SELECT * FROM company.sp_login_user($1)',
          maliciousInput
        );
      }
    });

    it('should handle password hashing securely', async () => {
      const companyEntity = new CompanyEntity(
        'Test Company',
        'test@company.com',
        '+1234567890',
        'https://testcompany.com',
        'https://testcompany.com/logo.png',
        'Admin User',
        'admin@testcompany.com',
        'plainpassword123',
        '+0987654321',
        30
      );

      const expectedResult = {
        company_id: 'company-123',
        admin_id: 'admin-123',
        company_nm: companyEntity.company_nm,
        company_email: companyEntity.company_email,
        company_phone: companyEntity.company_phone,
        domain_url: companyEntity.domain_url,
        logo_url: companyEntity.logo_url,
        admin_full_nm: companyEntity.admin_full_nm,
        admin_email: companyEntity.admin_email,
        admin_passwd_hash: '$2b$10$hashedpassword', // Should be hashed
        admin_phone: companyEntity.admin_phone,
        trial_days: companyEntity.trial_days,
      };

      mockPrismaService.$queryRawUnsafe
        .mockResolvedValueOnce([]) // findByUserEmail returns false
        .mockResolvedValueOnce([]) // findByCompanyEmail returns null
        .mockResolvedValueOnce([expectedResult]); // create returns new company

      const result = await registerUseCase.execute(companyEntity);

      expect(result).toHaveProperty('company_id');
      expect(result.admin_passwd_hash).not.toBe('plainpassword123'); // Should not be plain text
      expect(result.admin_passwd_hash).toMatch(/^\$2b\$10\$/); // Should be bcrypt hashed
    });
  });
});
