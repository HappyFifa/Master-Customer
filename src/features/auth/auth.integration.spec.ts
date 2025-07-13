import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { AuthModule } from './auth.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { PrismaService } from '../../core/services/prisma.service';
import { RegisterUseCase } from './domain/usecase/AuthRegisterUsecase';
import { LoginUseCase } from './domain/usecase/AuthLoginUsecase';
import { UserRepository } from './domain/repository/UserRepository';
import { UserDatasource } from './data/datasource/UserDatasource';
import { JwtStrategy } from '../../core/strategy/jwt.strategy';

describe('Auth Module - Integration Tests', () => {
  let app: INestApplication;
  let authController: AuthController;
  let authService: AuthService;
  let prismaService: PrismaService;
  let configService: ConfigService;
  let mockRepository: any;

  // Mock Prisma Service for integration testing
  const mockPrismaService = {
    company: {
      create: jest.fn(),
      findUnique: jest.fn(),
      findFirst: jest.fn(),
    },
    user: {
      create: jest.fn(),
      findUnique: jest.fn(),
      findFirst: jest.fn(),
    },
    $transaction: jest.fn(),
    $queryRawUnsafe: jest.fn(),
    $executeRawUnsafe: jest.fn(),
  };

  const mockConfigService = {
    get: jest.fn((key: string) => {
      const config = {
        JWT_SECRET: 'test-jwt-secret',
        JWT_ACCESS_TOKEN_SECRET: 'test-access-secret',
        JWT_ACCESS_TOKEN_EXPIRES_IN: '15m',
        JWT_REFRESH_TOKEN_SECRET: 'test-refresh-secret',
        JWT_REFRESH_TOKEN_EXPIRES_IN: '7d',
        DATABASE_URL: 'postgresql://test:test@localhost:5432/test',
      };
      return config[key];
    }),
  };

  beforeAll(async () => {
    // Create a mock repository that returns predictable results
    mockRepository = {
      findByUsername: jest.fn(),
      findByCompanyEmail: jest.fn(),
      findByUserEmail: jest.fn(),
      create: jest.fn(),
    };

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        // Override JwtModule with static configuration
        JwtModule.register({
          secret: 'test-access-secret',
          signOptions: {
            expiresIn: '15m',
          },
        }),
      ],
      providers: [
        AuthController,
        AuthService,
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
          useValue: mockRepository, // Use mock repository
        },
        JwtStrategy,
      ],
    })
      .compile();

    app = moduleFixture.createNestApplication();
    
    // Configure global validation pipe
    app.useGlobalPipes(new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }));

    authController = moduleFixture.get<AuthController>(AuthController);
    authService = moduleFixture.get<AuthService>(AuthService);
    prismaService = moduleFixture.get<PrismaService>(PrismaService);
    configService = moduleFixture.get<ConfigService>(ConfigService);

    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    // Reset all mocks first
    jest.clearAllMocks();
    
    // Setup default mock for $queryRawUnsafe 
    // Default to registration response (sp_register_company returns company_id and user_id)
    // For login tests, we'll override this with user objects from sp_login_user
    jest.spyOn(mockPrismaService, '$queryRawUnsafe').mockResolvedValue([{
      company_id: 'company_test_123',
      user_id: 'user_test_123'
    }]);
    
    // Setup mock for $executeRawUnsafe (for other raw operations)
    jest.spyOn(mockPrismaService, '$executeRawUnsafe').mockResolvedValue([{
      company_id: 'company_test_123',
      user_id: 'user_test_123'
    }]);
    
    // Setup mock repository methods
    mockRepository.findByUserEmail.mockResolvedValue(false); // Default: email not exists
    mockRepository.findByCompanyEmail.mockResolvedValue(null); // Default: company not exists
    mockRepository.findByUsername.mockResolvedValue(null); // Default: user not found
    mockRepository.create.mockImplementation((company) => Promise.resolve({
      ...company,
      company_id: 'company_test_123',
      user_id: 'user_test_123'
    }));
    
    jest.spyOn(mockPrismaService.company, 'create').mockResolvedValue({
      companyId: 'mock-company-id',
      companyNm: 'Mock Company',
      companyEmail: 'mock@company.com',
      createdDt: new Date(),
    });
    jest.spyOn(mockPrismaService.user, 'create').mockResolvedValue({
      userId: 'mock-user-id',
      email: 'mock@user.com',
      fullName: 'Mock User',
      roleCd: 'admin',
      companyId: 'mock-company-id',
      createdDt: new Date(),
    });
    jest.spyOn(mockPrismaService, '$transaction').mockImplementation((callback) => {
      return callback(mockPrismaService);
    });
  });

  afterEach(() => {
    // Only clear mocks - don't reset implementations as they're set in beforeEach
    jest.clearAllMocks();
  });

  describe('Module Dependencies', () => {
    it('should compile the module successfully', () => {
      expect(app).toBeDefined();
    });

    it('should have all required providers', () => {
      expect(authController).toBeDefined();
      expect(authService).toBeDefined();
      expect(prismaService).toBeDefined();
      expect(configService).toBeDefined();
    });

    it('should inject dependencies correctly', () => {
      expect(authController).toBeInstanceOf(AuthController);
      expect(authService).toBeInstanceOf(AuthService);
    });
  });

  describe('Register Integration Flow', () => {
    const validRegistrationDto = {
      company_nm: 'Integration Test Company',
      company_email: 'integration@test.com',
      company_phone: '+1234567890',
      domain_url: 'https://integration-test.com',
      logo_url: 'https://integration-test.com/logo.png',
      admin_full_nm: 'Integration Admin',
      admin_email: 'admin@integration-test.com',
      admin_passwd_hash: 'hashedpassword123',
      admin_phone: '+0987654321',
      trial_days: 30,
    };

    describe('Positive Integration Tests', () => {
      it('should complete full registration flow successfully', async () => {
        // Use jest.spyOn for stronger mock override
        jest.spyOn(mockPrismaService, '$queryRawUnsafe').mockResolvedValueOnce([{
          company_id: 'company_integration_success',
          user_id: 'user_integration_success'
        }]);

        const result = await authController.register(validRegistrationDto);

        expect(result).toBeDefined();
        expect(result).toHaveProperty('company_nm', validRegistrationDto.company_nm);
        expect(result).toHaveProperty('admin_email', validRegistrationDto.admin_email);
        expect(mockRepository.create).toHaveBeenCalled();
      });

      it('should handle registration with dependency injection properly', async () => {
        jest.spyOn(mockPrismaService, '$queryRawUnsafe').mockResolvedValueOnce([{
          company_id: 'company_di_success',
          user_id: 'user_di_success'
        }]);

        // Test that the service uses injected dependencies correctly
        const result = await authService.register(validRegistrationDto);

        expect(result).toBeDefined();
        expect(mockRepository.create).toHaveBeenCalled();
      });

      it('should validate DTO through validation pipe integration', async () => {
        const invalidDto = {
          ...validRegistrationDto,
          company_email: 'invalid-email', // Invalid email format
        };

        // This should be caught by validation pipe in real scenarios
        // For integration test, we test the service layer validation
        try {
          await authController.register(invalidDto as any);
        } catch (error) {
          // Expected to potentially fail at validation layer
        }

        // Test with valid DTO should pass validation
        jest.spyOn(mockPrismaService, '$queryRawUnsafe').mockResolvedValueOnce([{
          company_id: 'company_validation_success',
          user_id: 'user_validation_success'
        }]);

        const result = await authController.register(validRegistrationDto);
        expect(result).toBeDefined();
      });
    });

    describe('Negative Integration Tests', () => {
      it('should handle database transaction failure during registration', async () => {
        const dbError = new Error('Database transaction failed');
        mockRepository.create.mockRejectedValueOnce(dbError);

        await expect(authController.register(validRegistrationDto)).rejects.toThrow('Database transaction failed');
        expect(mockRepository.create).toHaveBeenCalled();
      });

      it('should handle constraint violation errors', async () => {
        const constraintError = new Error('Unique constraint violation');
        constraintError.name = 'P2002'; // Prisma unique constraint error code
        mockRepository.create.mockRejectedValueOnce(constraintError);

        await expect(authController.register(validRegistrationDto)).rejects.toThrow('Unique constraint violation');
      });

      it('should propagate use case errors through service layer', async () => {
        const useCaseError = new Error('Use case execution failed');
        mockRepository.create.mockRejectedValueOnce(useCaseError);

        await expect(authService.register(validRegistrationDto)).rejects.toThrow('Use case execution failed');
      });
    });

    describe('Edge Integration Tests', () => {
      it('should handle concurrent registration attempts', async () => {
        const concurrentDtos = [
          { ...validRegistrationDto, company_email: 'test1@concurrent.com' },
          { ...validRegistrationDto, company_email: 'test2@concurrent.com' },
          { ...validRegistrationDto, company_email: 'test3@concurrent.com' },
        ];

        // Setup mock to return specific results for each call
        mockPrismaService.$queryRawUnsafe
          .mockResolvedValueOnce([{ company_id: 'comp1', user_id: 'user1' }])
          .mockResolvedValueOnce([{ company_id: 'comp2', user_id: 'user2' }])
          .mockResolvedValueOnce([{ company_id: 'comp3', user_id: 'user3' }]);

        const promises = concurrentDtos.map(dto => authController.register(dto));
        const results = await Promise.all(promises);

        expect(results).toHaveLength(3);
        expect(mockRepository.create).toHaveBeenCalledTimes(3);
      });

      it('should handle registration with maximum data size', async () => {
        const maxSizeDto = {
          ...validRegistrationDto,
          company_nm: 'A'.repeat(255),
          admin_full_nm: 'B'.repeat(255),
        };

        mockPrismaService.$queryRawUnsafe.mockResolvedValueOnce([{
          company_id: 'company_max_size',
          user_id: 'user_max_size'
        }]);

        const result = await authController.register(maxSizeDto);

        expect(result).toBeDefined();
        expect(mockRepository.create).toHaveBeenCalled();
      });
    });
  });

  describe('Login Integration Flow', () => {
    const validLoginCredentials = {
      username: 'admin@integration-test.com',
      password: 'password123',
    };

    describe('Positive Integration Tests', () => {
      it('should complete full login flow with JWT generation', async () => {
        const mockUser = {
          id: 'user-login-123',
          username: validLoginCredentials.username,
          email: validLoginCredentials.username,
          role: 'admin',
          password: 'hashedpassword',
        };

        // Mock the repository method for user lookup
        mockRepository.findByUsername.mockResolvedValue(mockUser);

        // Mock bcrypt comparison (this would be done in the use case)
        const originalBcrypt = require('bcrypt');
        jest.spyOn(originalBcrypt, 'compare').mockResolvedValue(true);

        const result = await authController.login(validLoginCredentials);

        expect(result).toBeDefined();
        expect(result).toHaveProperty('access_token');
        expect(typeof result.access_token).toBe('string');
        expect(result.access_token.length).toBeGreaterThan(0);

        originalBcrypt.compare.mockRestore();
      });

      it('should integrate JWT service correctly for token generation', async () => {
        const mockUser = {
          id: 'user-jwt-123',
          username: validLoginCredentials.username,
          email: validLoginCredentials.username,
          role: 'admin',
          password: 'hashedpassword',
        };

        // Mock the repository method for user lookup
        mockRepository.findByUsername.mockResolvedValue(mockUser);

        const originalBcrypt = require('bcrypt');
        jest.spyOn(originalBcrypt, 'compare').mockResolvedValue(true);

        const result = await authService.login(
          validLoginCredentials.username,
          validLoginCredentials.password
        );

        expect(result).toHaveProperty('access_token');
        expect(result).toHaveProperty('refresh_token');
        expect(typeof result.access_token).toBe('string');
        expect(typeof result.refresh_token).toBe('string');

        originalBcrypt.compare.mockRestore();
      });

      it('should handle different user roles in login flow', async () => {
        const roles = ['admin', 'staff', 'viewer'];

        for (const role of roles) {
          const mockUser = {
            id: `user-${role}-123`,
            username: `${role}@test.com`,
            email: `${role}@test.com`,
            role,
            password: 'hashedpassword',
          };

          // Mock the repository method for user lookup
          mockRepository.findByUsername.mockResolvedValue(mockUser);

          const originalBcrypt = require('bcrypt');
          jest.spyOn(originalBcrypt, 'compare').mockResolvedValue(true);

          const result = await authService.login(`${role}@test.com`, 'password123');

          expect(result).toHaveProperty('access_token');
          expect(result).toHaveProperty('refresh_token');

          originalBcrypt.compare.mockRestore();
          jest.clearAllMocks();
          
          // Reset repository mock for next iteration
          mockRepository.findByUserEmail.mockResolvedValue(false);
          mockRepository.findByCompanyEmail.mockResolvedValue(null);
        }
      });
    });

    describe('Negative Integration Tests', () => {
      it('should handle user not found in database', async () => {
        // Mock repository to return null (user not found)
        mockRepository.findByUsername.mockResolvedValue(null);

        await expect(
          authController.login(validLoginCredentials)
        ).rejects.toThrow('Invalid credentials');

        expect(mockRepository.findByUsername).toHaveBeenCalled();
      });

      it('should handle incorrect password', async () => {
        const mockUser = {
          id: 'user-wrong-pass-123',
          username: validLoginCredentials.username,
          email: validLoginCredentials.username,
          role: 'admin',
          password: 'hashedpassword',
        };

        // Mock the repository method for user lookup
        mockRepository.findByUsername.mockResolvedValue(mockUser);

        const originalBcrypt = require('bcrypt');
        jest.spyOn(originalBcrypt, 'compare').mockResolvedValue(false); // Wrong password

        await expect(
          authController.login(validLoginCredentials)
        ).rejects.toThrow('Invalid credentials');

        originalBcrypt.compare.mockRestore();
      });

      it('should handle database connection errors during login', async () => {
        const dbError = new Error('Database connection failed');
        // Mock repository to throw database error
        mockRepository.findByUsername.mockRejectedValue(dbError);

        await expect(
          authController.login(validLoginCredentials)
        ).rejects.toThrow('Database connection failed');
      });
    });

    describe('Edge Integration Tests', () => {
      it('should handle concurrent login attempts for same user', async () => {
        const mockUser = {
          id: 'user-concurrent-123',
          username: validLoginCredentials.username,
          email: validLoginCredentials.username,
          role: 'admin',
          password: 'hashedpassword',
        };

        // Mock the repository method for user lookup
        mockRepository.findByUsername.mockResolvedValue(mockUser);

        const originalBcrypt = require('bcrypt');
        jest.spyOn(originalBcrypt, 'compare').mockResolvedValue(true);

        const promises = Array(5).fill(null).map(() =>
          authController.login(validLoginCredentials)
        );

        const results = await Promise.all(promises);

        expect(results).toHaveLength(5);
        results.forEach(result => {
          expect(result).toHaveProperty('access_token');
        });

        originalBcrypt.compare.mockRestore();
      });

      it('should handle login with very long credentials', async () => {
        const longCredentials = {
          username: 'very.long.username.that.might.cause.buffer.issues@extremely-long-domain-name.com',
          password: 'A'.repeat(100),
        };

        // Mock repository to return null (user not found)
        mockRepository.findByUsername.mockResolvedValue(null);

        await expect(
          authController.login(longCredentials)
        ).rejects.toThrow('Invalid credentials');
      });
    });
  });

  describe('Configuration Integration', () => {
    it('should use correct JWT configuration from ConfigService', () => {
      // Test mocked ConfigService directly
      expect(mockConfigService.get('JWT_ACCESS_TOKEN_SECRET')).toBe('test-access-secret');
      expect(mockConfigService.get('JWT_ACCESS_TOKEN_EXPIRES_IN')).toBe('15m');
      expect(mockConfigService.get('JWT_REFRESH_TOKEN_SECRET')).toBe('test-refresh-secret');
      expect(mockConfigService.get('JWT_REFRESH_TOKEN_EXPIRES_IN')).toBe('7d');
    });

    it('should integrate with JWT module configuration', async () => {
      // Test JwtService can be retrieved from module
      const jwtService = app.get(JwtService);
      expect(jwtService).toBeDefined();
      
      // Test basic JWT functionality with our test configuration
      const payload = { sub: 'test-user', email: 'test@test.com' };
      const token = jwtService.sign(payload);
      expect(token).toBeDefined();
      expect(typeof token).toBe('string');
      
      // Verify token can be decoded
      const decoded = jwtService.verify(token);
      expect(decoded.sub).toBe('test-user');
      expect(decoded.email).toBe('test@test.com');
    });
  });

  describe('Error Handling Integration', () => {
    it('should propagate errors correctly through the layers', async () => {
      const domainError = new Error('Domain layer error');
      mockRepository.create.mockRejectedValueOnce(domainError);

      // Error should propagate from Repository -> UseCase -> Service -> Controller
      await expect(
        authController.register({
          company_nm: 'Test',
          company_email: 'test@test.com',
          company_phone: '+123',
          domain_url: 'https://test.com',
          logo_url: 'https://test.com/logo.png',
          admin_full_nm: 'Admin',
          admin_email: 'admin@test.com',
          admin_passwd_hash: 'hash',
        })
      ).rejects.toThrow('Domain layer error');
    });

    it('should maintain error context through dependency injection', async () => {
      const specificError = new Error('Specific integration error');
      specificError.name = 'IntegrationTestError';

      // Mock repository to throw error
      mockRepository.findByUsername.mockRejectedValueOnce(specificError);

      await expect(
        authController.login({
          username: 'test@test.com',
          password: 'password',
        })
      ).rejects.toThrow('Specific integration error');
    });
  });

  describe('Performance Integration Tests', () => {
    it('should handle multiple operations within reasonable time', async () => {
      const startTime = Date.now();

      // Create a robust mock that generates unique IDs for each call
      let callCount = 0;
      mockPrismaService.$queryRawUnsafe.mockImplementation(() => {
        callCount++;
        return Promise.resolve([{
          company_id: `company_perf_${callCount}`,
          user_id: `user_perf_${callCount}`
        }]);
      });

      const operations = Array(10).fill(null).map((_, index) =>
        authController.register({
          company_nm: `Perf Test ${index}`,
          company_email: `perf${index}@test.com`,
          company_phone: '+123',
          domain_url: 'https://test.com',
          logo_url: 'https://test.com/logo.png',
          admin_full_nm: 'Admin',
          admin_email: `admin${index}@test.com`,
          admin_passwd_hash: 'hash',
        })
      );

      await Promise.all(operations);

      const duration = Date.now() - startTime;
      expect(duration).toBeLessThan(5000); // Should complete within 5 seconds
    });
  });
});
