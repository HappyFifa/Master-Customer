import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { AuthModule } from './auth.module';
import { AuthService } from './auth.service';
import { RegisterUseCase } from './domain/usecase/AuthRegisterUsecase';
import { LoginUseCase } from './domain/usecase/AuthLoginUsecase';
import { UserDatasource } from './data/datasource/UserDatasource';
import { PrismaService } from '../../core/services/prisma.service';
import { CompanyEntity, UserEntity } from './domain/entity/UserEntity';
import * as bcrypt from 'bcrypt';

// Mock bcrypt module
jest.mock('bcrypt', () => ({
  compare: jest.fn(),
  hash: jest.fn(),
}));

describe('Auth Comprehensive Integration Tests', () => {
  let app: INestApplication;
  let authService: AuthService;
  let registerUseCase: RegisterUseCase;
  let loginUseCase: LoginUseCase;
  let userDatasource: UserDatasource;
  let prismaService: PrismaService;
  let jwtService: JwtService;
  let configService: ConfigService;

  const mockPrismaService = {
    $queryRawUnsafe: jest.fn(),
  };

  const mockConfigService = {
    get: jest.fn((key: string) => {
      const configs = {
        JWT_SECRET: 'test-secret',
        JWT_REFRESH_SECRET: 'test-refresh-secret',
        JWT_EXPIRATION_TIME: '1h',
        JWT_REFRESH_EXPIRATION_TIME: '7d',
      };
      return configs[key];
    }),
  };

  const mockJwtService = {
    sign: jest.fn((payload: any) => 'test-token'),
    verify: jest.fn((token: string) => ({
      sub: 'user123',
      username: 'testuser',
      role: 'admin',
    })),
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AuthModule],
    })
      .overrideProvider(PrismaService)
      .useValue(mockPrismaService)
      .overrideProvider(ConfigService)
      .useValue(mockConfigService)
      .overrideProvider(JwtService)
      .useValue(mockJwtService)
      .compile();

    app = moduleFixture.createNestApplication();
    
    authService = moduleFixture.get<AuthService>(AuthService);
    registerUseCase = moduleFixture.get<RegisterUseCase>(RegisterUseCase);
    loginUseCase = moduleFixture.get<LoginUseCase>(LoginUseCase);
    userDatasource = moduleFixture.get<UserDatasource>(UserDatasource);
    prismaService = moduleFixture.get<PrismaService>(PrismaService);
    jwtService = moduleFixture.get<JwtService>(JwtService);
    configService = moduleFixture.get<ConfigService>(ConfigService);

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

    // Reset bcrypt mocks
    (bcrypt.compare as jest.Mock).mockReset();
    (bcrypt.hash as jest.Mock).mockReset();
    
    // Set default bcrypt behaviors
    (bcrypt.hash as jest.Mock).mockResolvedValue('hashed-password');
    (bcrypt.compare as jest.Mock).mockResolvedValue(false); // Default to false for security
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /auth/register', () => {
    const validRegistrationDto = {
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
      it('should register a new company successfully', async () => {
        // Mock database responses
        mockPrismaService.$queryRawUnsafe
          .mockResolvedValueOnce([{ count: 0 }]) // findByUserEmail returns false
          .mockResolvedValueOnce([]) // findByCompanyEmail returns null
          .mockResolvedValueOnce([{ // create returns IDs from stored procedure
            company_id: 'company-123',
            user_id: 'user-123',
          }]);

        const response = await request(app.getHttpServer())
          .post('/auth/register')
          .send(validRegistrationDto)
          .expect(201);

        expect(response.body).toHaveProperty('company_id');
        expect(response.body).toHaveProperty('admin_id'); // Set by datasource from user_id
        expect(response.body.company_nm).toBe(validRegistrationDto.company_nm);
        expect(response.body.company_email).toBe(validRegistrationDto.company_email);
        expect(response.body.admin_email).toBe(validRegistrationDto.admin_email);
      });

      it('should register with minimal required fields', async () => {
        const minimalDto = {
          company_nm: 'Test Company',
          company_email: 'test@company.com',
          company_phone: '+1234567890',
          domain_url: 'https://testcompany.com',
          logo_url: 'https://testcompany.com/logo.png',
          admin_full_nm: 'Admin User',
          admin_email: 'admin@testcompany.com',
          admin_passwd_hash: 'hashedpassword123',
        };

        mockPrismaService.$queryRawUnsafe
          .mockResolvedValueOnce([{ count: 0 }]) // findByUserEmail returns false
          .mockResolvedValueOnce([]) // findByCompanyEmail returns null
          .mockResolvedValueOnce([{ // create returns IDs from stored procedure
            company_id: 'company-123',
            user_id: 'user-123',
          }]);

        const response = await request(app.getHttpServer())
          .post('/auth/register')
          .send(minimalDto)
          .expect(201);

        expect(response.body).toHaveProperty('company_id');
        expect(response.body).toHaveProperty('admin_id');
        expect(response.body.company_nm).toBe(minimalDto.company_nm);
      });

      it('should handle large trial days', async () => {
        const dtoWithLargeTrial = {
          ...validRegistrationDto,
          trial_days: 365,
        };

        mockPrismaService.$queryRawUnsafe
          .mockResolvedValueOnce([{ count: 0 }]) // findByUserEmail returns false
          .mockResolvedValueOnce([]) // findByCompanyEmail returns null
          .mockResolvedValueOnce([{ // create returns IDs from stored procedure
            company_id: 'company-123',
            user_id: 'user-123',
          }]);

        const response = await request(app.getHttpServer())
          .post('/auth/register')
          .send(dtoWithLargeTrial)
          .expect(201);

        expect(response.body).toHaveProperty('company_id');
        expect(response.body.trial_days).toBe(365);
      });
    });

    // Negative Test Cases
    describe('Negative Cases', () => {
      it('should return 409 when admin email already exists', async () => {
        mockPrismaService.$queryRawUnsafe
          .mockResolvedValueOnce([{ count: 1 }]); // findByUserEmail returns true

        const response = await request(app.getHttpServer())
          .post('/auth/register')
          .send(validRegistrationDto)
          .expect(409);

        expect(response.body.message).toContain('Admin email already exists');
      });

      it('should return 409 when company email already exists', async () => {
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

        const response = await request(app.getHttpServer())
          .post('/auth/register')
          .send(validRegistrationDto)
          .expect(409);

        expect(response.body.message).toContain('Company email already exists');
      });

      it('should return 400 for missing required fields', async () => {
        const invalidDto = {
          company_nm: 'Test Company',
          // Missing required fields
        };

        const response = await request(app.getHttpServer())
          .post('/auth/register')
          .send(invalidDto)
          .expect(400);

        expect(response.body.message).toContain('User email is required');
      });

      it('should return 400 for invalid email format', async () => {
        const invalidEmailDto = {
          ...validRegistrationDto,
          company_email: 'invalid-email',
        };

        const response = await request(app.getHttpServer())
          .post('/auth/register')
          .send(invalidEmailDto)
          .expect(400);

        expect(response.body.message).toContain('email');
      });

      it('should return 500 for database errors', async () => {
        mockPrismaService.$queryRawUnsafe
          .mockRejectedValueOnce(new Error('Database connection failed'));

        const response = await request(app.getHttpServer())
          .post('/auth/register')
          .send(validRegistrationDto)
          .expect(500);

        expect(response.body.message).toContain('Failed to check user email existence');
      });
    });

    // Edge Cases
    describe('Edge Cases', () => {
      it('should handle empty optional fields', async () => {
        const dtoWithEmptyOptionals = {
          ...validRegistrationDto,
          admin_phone: '',
          trial_days: 0,
        };

        mockPrismaService.$queryRawUnsafe
          .mockResolvedValueOnce([{ count: 0 }]) // findByUserEmail returns false
          .mockResolvedValueOnce([]) // findByCompanyEmail returns null
          .mockResolvedValueOnce([{ // create returns IDs from stored procedure
            company_id: 'company-123',
            user_id: 'user-123',
          }]);

        const response = await request(app.getHttpServer())
          .post('/auth/register')
          .send(dtoWithEmptyOptionals)
          .expect(201);

        expect(response.body).toHaveProperty('company_id');
        expect(response.body.admin_phone).toBe('');
        expect(response.body.trial_days).toBe(30); // Default value
      });

      it('should handle special characters in company data', async () => {
        const dtoWithSpecialChars = {
          ...validRegistrationDto,
          company_nm: 'Test & Company™',
          admin_full_nm: 'Admin O\'Connor',
          company_email: 'test+admin@company.co.uk',
          admin_email: 'admin+test@company.co.uk',
        };

        mockPrismaService.$queryRawUnsafe
          .mockResolvedValueOnce([{ count: 0 }]) // findByUserEmail returns false
          .mockResolvedValueOnce([]) // findByCompanyEmail returns null
          .mockResolvedValueOnce([{ // create returns IDs from stored procedure
            company_id: 'company-123',
            user_id: 'user-123',
          }]);

        const response = await request(app.getHttpServer())
          .post('/auth/register')
          .send(dtoWithSpecialChars)
          .expect(201);

        expect(response.body).toHaveProperty('company_id');
        expect(response.body.company_nm).toBe('Test & Company™');
        expect(response.body.admin_full_nm).toBe('Admin O\'Connor');
      });

      it('should handle very long input fields', async () => {
        const longFieldDto = {
          ...validRegistrationDto,
          company_nm: 'A'.repeat(255),
          admin_full_nm: 'B'.repeat(255),
        };

        mockPrismaService.$queryRawUnsafe
          .mockResolvedValueOnce([{ count: 0 }]) // findByUserEmail returns false
          .mockResolvedValueOnce([]) // findByCompanyEmail returns null
          .mockResolvedValueOnce([{ // create returns IDs from stored procedure
            company_id: 'company-123',
            user_id: 'user-123',
          }]);

        const response = await request(app.getHttpServer())
          .post('/auth/register')
          .send(longFieldDto)
          .expect(201);

        expect(response.body).toHaveProperty('company_id');
        expect(response.body.company_nm).toBe('A'.repeat(255));
      });
    });
  });

  describe('POST /auth/login', () => {
    const validLoginDto = {
      username: 'admin@testcompany.com',
      password: 'password123',
    };

    const mockUser = {
      id: 'user-123',
      username: 'admin@testcompany.com',
      password: '$2b$10$hashedpassword',
      role: 'admin',
      email: 'admin@testcompany.com',
      refreshToken: null,
    };

    // Positive Test Cases
    describe('Positive Cases', () => {
      it('should login successfully with valid credentials', async () => {
        // Mock user lookup to return valid user
        mockPrismaService.$queryRawUnsafe
          .mockResolvedValueOnce([mockUser]);

        // Mock bcrypt.compare to return true
        (bcrypt.compare as jest.Mock).mockResolvedValue(true);

        const response = await request(app.getHttpServer())
          .post('/auth/login')
          .send(validLoginDto)
          .expect(200);

        expect(response.body).toHaveProperty('access_token');
        expect(response.body).toHaveProperty('refresh_token');
        expect(typeof response.body.access_token).toBe('string');
        expect(typeof response.body.refresh_token).toBe('string');
      });

      it('should handle different user roles', async () => {
        const staffUser = {
          ...mockUser,
          id: 'user-456',
          username: 'staff@testcompany.com',
          role: 'staff',
          email: 'staff@testcompany.com',
        };

        mockPrismaService.$queryRawUnsafe
          .mockResolvedValueOnce([staffUser]);

        (bcrypt.compare as jest.Mock).mockResolvedValue(true);

        const response = await request(app.getHttpServer())
          .post('/auth/login')
          .send({
            username: 'staff@testcompany.com',
            password: 'password123',
          })
          .expect(200);

        expect(response.body).toHaveProperty('access_token');
        expect(response.body).toHaveProperty('refresh_token');
      });

      it('should handle email with special characters', async () => {
        const userWithSpecialEmail = {
          ...mockUser,
          username: 'admin+test@test-company.co.uk',
          email: 'admin+test@test-company.co.uk',
        };

        mockPrismaService.$queryRawUnsafe
          .mockResolvedValueOnce([userWithSpecialEmail]);

        (bcrypt.compare as jest.Mock).mockResolvedValue(true);

        const response = await request(app.getHttpServer())
          .post('/auth/login')
          .send({
            username: 'admin+test@test-company.co.uk',
            password: 'password123',
          })
          .expect(200);

        expect(response.body).toHaveProperty('access_token');
        expect(response.body).toHaveProperty('refresh_token');
      });
    });

    // Negative Test Cases
    describe('Negative Cases', () => {
      it('should return 401 for invalid credentials', async () => {
        mockPrismaService.$queryRawUnsafe
          .mockResolvedValueOnce([mockUser]);

        jest.doMock('bcrypt', () => ({
          compare: jest.fn().mockResolvedValue(false),
        }));

        const response = await request(app.getHttpServer())
          .post('/auth/login')
          .send({
            username: validLoginDto.username,
            password: 'wrongpassword',
          })
          .expect(401);

        expect(response.body.message).toContain('Invalid credentials');
      });

      it('should return 401 for non-existent user', async () => {
        mockPrismaService.$queryRawUnsafe
          .mockResolvedValueOnce([]); // User not found

        const response = await request(app.getHttpServer())
          .post('/auth/login')
          .send({
            username: 'nonexistent@example.com',
            password: 'password123',
          })
          .expect(401);

        expect(response.body.message).toContain('Invalid credentials');
      });

      it('should return 400 for missing username', async () => {
        const response = await request(app.getHttpServer())
          .post('/auth/login')
          .send({
            password: 'password123',
          })
          .expect(400);

        expect(response.body.message).toContain('Username/email is required');
      });

      it('should return 401 for missing password', async () => {
        const response = await request(app.getHttpServer())
          .post('/auth/login')
          .send({
            username: 'admin@testcompany.com',
          })
          .expect(401);

        expect(response.body.message).toContain('Invalid credentials');
      });

      it('should return 400 for empty username', async () => {
        const response = await request(app.getHttpServer())
          .post('/auth/login')
          .send({
            username: '',
            password: 'password123',
          })
          .expect(400);

        expect(response.body.message).toContain('Username/email is required');
      });

      it('should return 401 for empty password', async () => {
        const response = await request(app.getHttpServer())
          .post('/auth/login')
          .send({
            username: 'admin@testcompany.com',
            password: '',
          })
          .expect(401);

        expect(response.body.message).toContain('Invalid credentials');
      });

      it('should return 500 for database errors', async () => {
        mockPrismaService.$queryRawUnsafe
          .mockRejectedValueOnce(new Error('Database connection failed'));

        const response = await request(app.getHttpServer())
          .post('/auth/login')
          .send(validLoginDto)
          .expect(500);

        expect(response.body.message).toContain('Failed to retrieve user information');
      });
    });

    // Edge Cases
    describe('Edge Cases', () => {
      it('should handle whitespace in username', async () => {
        mockPrismaService.$queryRawUnsafe
          .mockResolvedValueOnce([mockUser]);

        (bcrypt.compare as jest.Mock).mockResolvedValue(true);

        const response = await request(app.getHttpServer())
          .post('/auth/login')
          .send({
            username: '  admin@testcompany.com  ',
            password: 'password123',
          })
          .expect(200);

        expect(response.body).toHaveProperty('access_token');
        expect(response.body).toHaveProperty('refresh_token');
      });

      it('should handle very long password', async () => {
        const longPassword = 'a'.repeat(1000);
        
        mockPrismaService.$queryRawUnsafe
          .mockResolvedValueOnce([mockUser]);

        (bcrypt.compare as jest.Mock).mockResolvedValue(true);

        const response = await request(app.getHttpServer())
          .post('/auth/login')
          .send({
            username: validLoginDto.username,
            password: longPassword,
          })
          .expect(200);

        expect(response.body).toHaveProperty('access_token');
        expect(response.body).toHaveProperty('refresh_token');
      });

      it('should handle special characters in password', async () => {
        const specialPassword = '!@#$%^&*()_+-=[]{}|;:,.<>?';
        
        mockPrismaService.$queryRawUnsafe
          .mockResolvedValueOnce([mockUser]);

        jest.doMock('bcrypt', () => ({
          compare: jest.fn().mockResolvedValue(true),
        }));

        const response = await request(app.getHttpServer())
          .post('/auth/login')
          .send({
            username: validLoginDto.username,
            password: specialPassword,
          })
          .expect(200);

        expect(response.body).toHaveProperty('access_token');
        expect(response.body).toHaveProperty('refresh_token');
      });
    });
  });

  describe('POST /auth/refresh', () => {
    const validRefreshToken = 'valid.refresh.token';

    // Positive Test Cases
    describe('Positive Cases', () => {
      it('should refresh token successfully', async () => {
        const mockPayload = {
          sub: 'user-123',
          username: 'admin@testcompany.com',
          role: 'admin',
        };

        // Mock JWT verification and signing
        jest.spyOn(jwtService, 'verify').mockReturnValue(mockPayload);
        jest.spyOn(jwtService, 'sign').mockReturnValue('new.access.token');

        const response = await request(app.getHttpServer())
          .post('/auth/refresh')
          .send({
            refresh_token: validRefreshToken,
          })
          .expect(200);

        expect(response.body).toHaveProperty('access_token');
        expect(response.body.access_token).toBe('new.access.token');
      });

      it('should handle different user roles in refresh', async () => {
        const staffPayload = {
          sub: 'user-456',
          username: 'staff@testcompany.com',
          role: 'staff',
        };

        jest.spyOn(jwtService, 'verify').mockReturnValue(staffPayload);
        jest.spyOn(jwtService, 'sign').mockReturnValue('new.staff.access.token');

        const response = await request(app.getHttpServer())
          .post('/auth/refresh')
          .send({
            refresh_token: validRefreshToken,
          })
          .expect(200);

        expect(response.body).toHaveProperty('access_token');
        expect(response.body.access_token).toBe('new.staff.access.token');
      });
    });

    // Negative Test Cases
    describe('Negative Cases', () => {
      it('should return 401 for invalid refresh token', async () => {
        jest.spyOn(jwtService, 'verify').mockImplementation(() => {
          throw new Error('Invalid token');
        });

        const response = await request(app.getHttpServer())
          .post('/auth/refresh')
          .send({
            refresh_token: 'invalid.refresh.token',
          })
          .expect(401);

        expect(response.body.message).toContain('invalid or expired');
      });

      it('should return 401 for expired refresh token', async () => {
        jest.spyOn(jwtService, 'verify').mockImplementation(() => {
          throw new Error('Token expired');
        });

        const response = await request(app.getHttpServer())
          .post('/auth/refresh')
          .send({
            refresh_token: 'expired.refresh.token',
          })
          .expect(401);

        expect(response.body.message).toContain('invalid or expired');
      });

      it('should return 401 for malformed refresh token', async () => {
        jest.spyOn(jwtService, 'verify').mockImplementation(() => {
          throw new Error('Malformed token');
        });

        const response = await request(app.getHttpServer())
          .post('/auth/refresh')
          .send({
            refresh_token: 'malformed.token',
          })
          .expect(401);

        expect(response.body.message).toContain('invalid or expired');
      });

      it('should return 401 for missing refresh token', async () => {
        const response = await request(app.getHttpServer())
          .post('/auth/refresh')
          .send({})
          .expect(401);

        expect(response.body.message).toContain('Refresh token invalid or expired');
      });
    });

    // Edge Cases
    describe('Edge Cases', () => {
      it('should handle empty refresh token', async () => {
        jest.spyOn(jwtService, 'verify').mockImplementation(() => {
          throw new Error('No token provided');
        });

        const response = await request(app.getHttpServer())
          .post('/auth/refresh')
          .send({
            refresh_token: '',
          })
          .expect(401);

        expect(response.body.message).toContain('invalid or expired');
      });

      it('should handle null refresh token', async () => {
        jest.spyOn(jwtService, 'verify').mockImplementation(() => {
          throw new Error('No token provided');
        });

        const response = await request(app.getHttpServer())
          .post('/auth/refresh')
          .send({
            refresh_token: null,
          })
          .expect(401);

        expect(response.body.message).toContain('invalid or expired');
      });

      it('should handle very long refresh token', async () => {
        const longToken = 'a'.repeat(1000);
        
        jest.spyOn(jwtService, 'verify').mockImplementation(() => {
          throw new Error('Token too long');
        });

        const response = await request(app.getHttpServer())
          .post('/auth/refresh')
          .send({
            refresh_token: longToken,
          })
          .expect(401);

        expect(response.body.message).toContain('invalid or expired');
      });
    });
  });

  describe('Integration Service Tests', () => {
    it('should have all services properly injected', () => {
      expect(authService).toBeDefined();
      expect(registerUseCase).toBeDefined();
      expect(loginUseCase).toBeDefined();
      expect(userDatasource).toBeDefined();
      expect(prismaService).toBeDefined();
      expect(jwtService).toBeDefined();
      expect(configService).toBeDefined();
    });

    it('should handle service method calls', async () => {
      const registrationDto = {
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

      mockPrismaService.$queryRawUnsafe
        .mockResolvedValueOnce([]) // findByUserEmail returns false
        .mockResolvedValueOnce([]) // findByCompanyEmail returns null
        .mockResolvedValueOnce([{ // create returns new company
          ...registrationDto,
          company_id: 'company-123',
          admin_id: 'admin-123',
        }]);

      const result = await authService.register(registrationDto);

      expect(result).toHaveProperty('company_id');
      expect(result).toHaveProperty('admin_id');
      expect(result.company_nm).toBe(registrationDto.company_nm);
    });
  });
});
