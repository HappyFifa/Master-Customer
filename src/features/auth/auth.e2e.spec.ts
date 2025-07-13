import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../../app.module';
import { PrismaService } from '../../core/services/prisma.service';
import { ConfigService } from '@nestjs/config';

describe('Auth End-to-End Tests', () => {
  let app: INestApplication;
  let prismaService: PrismaService;
  let configService: ConfigService;

  const mockPrismaService = {
    $queryRawUnsafe: jest.fn(),
  };

  const mockConfigService = {
    get: jest.fn(),
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue(mockPrismaService)
      .overrideProvider(ConfigService)
      .useValue(mockConfigService)
      .compile();

    app = moduleFixture.createNestApplication();
    prismaService = moduleFixture.get<PrismaService>(PrismaService);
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
  });

  afterAll(async () => {
    await app.close();
  });

  describe('Complete Authentication Flow', () => {
    // Positive Test Cases
    describe('Positive Cases', () => {
      it('should complete full registration -> login -> refresh flow', async () => {
        const registrationDto = {
          company_nm: 'Test Company E2E',
          company_email: 'test@company-e2e.com',
          company_phone: '+1234567890',
          domain_url: 'https://testcompany-e2e.com',
          logo_url: 'https://testcompany-e2e.com/logo.png',
          admin_full_nm: 'Admin E2E User',
          admin_email: 'admin@testcompany-e2e.com',
          admin_passwd_hash: 'hashedpassword123',
          admin_phone: '+0987654321',
          trial_days: 30,
        };

        const loginDto = {
          username: 'admin@testcompany-e2e.com',
          password: 'password123',
        };

        // Step 1: Register
        mockPrismaService.$queryRawUnsafe
          .mockResolvedValueOnce([]) // findByUserEmail returns false
          .mockResolvedValueOnce([]) // findByCompanyEmail returns null
          .mockResolvedValueOnce([{ // create returns new company
            ...registrationDto,
            company_id: 'company-e2e-123',
            admin_id: 'admin-e2e-123',
          }]);

        const registerResponse = await request(app.getHttpServer())
          .post('/auth/register')
          .send(registrationDto)
          .expect(201);

        expect(registerResponse.body).toHaveProperty('company_id');
        expect(registerResponse.body).toHaveProperty('admin_id');
        expect(registerResponse.body.company_nm).toBe(registrationDto.company_nm);

        // Step 2: Login
        const mockUser = {
          id: 'admin-e2e-123',
          username: 'admin@testcompany-e2e.com',
          password: '$2b$10$hashedpassword',
          role: 'admin',
          email: 'admin@testcompany-e2e.com',
          refreshToken: null,
        };

        mockPrismaService.$queryRawUnsafe
          .mockResolvedValueOnce([mockUser]);

        // Mock bcrypt.compare to return true
        jest.doMock('bcrypt', () => ({
          compare: jest.fn().mockResolvedValue(true),
        }));

        const loginResponse = await request(app.getHttpServer())
          .post('/auth/login')
          .send(loginDto)
          .expect(200);

        expect(loginResponse.body).toHaveProperty('access_token');
        expect(loginResponse.body).toHaveProperty('refresh_token');
        expect(typeof loginResponse.body.access_token).toBe('string');
        expect(typeof loginResponse.body.refresh_token).toBe('string');

        // Step 3: Refresh Token
        const refreshToken = loginResponse.body.refresh_token;
        
        // Mock JWT service for refresh
        const jwtService = app.get('JwtService');
        jest.spyOn(jwtService, 'verify').mockReturnValue({
          sub: 'admin-e2e-123',
          username: 'admin@testcompany-e2e.com',
          role: 'admin',
        });
        jest.spyOn(jwtService, 'sign').mockReturnValue('new.access.token.e2e');

        const refreshResponse = await request(app.getHttpServer())
          .post('/auth/refresh')
          .send({ refresh_token: refreshToken })
          .expect(200);

        expect(refreshResponse.body).toHaveProperty('access_token');
        expect(refreshResponse.body.access_token).toBe('new.access.token.e2e');
      });

      it('should handle multiple user registrations and logins', async () => {
        const users = [
          {
            registration: {
              company_nm: 'Company A',
              company_email: 'company-a@example.com',
              company_phone: '+1111111111',
              domain_url: 'https://company-a.com',
              logo_url: 'https://company-a.com/logo.png',
              admin_full_nm: 'Admin A',
              admin_email: 'admin-a@example.com',
              admin_passwd_hash: 'hashedpassword123',
              admin_phone: '+1111111112',
              trial_days: 30,
            },
            login: {
              username: 'admin-a@example.com',
              password: 'password123',
            },
          },
          {
            registration: {
              company_nm: 'Company B',
              company_email: 'company-b@example.com',
              company_phone: '+2222222222',
              domain_url: 'https://company-b.com',
              logo_url: 'https://company-b.com/logo.png',
              admin_full_nm: 'Admin B',
              admin_email: 'admin-b@example.com',
              admin_passwd_hash: 'hashedpassword123',
              admin_phone: '+2222222223',
              trial_days: 60,
            },
            login: {
              username: 'admin-b@example.com',
              password: 'password123',
            },
          },
        ];

        for (let i = 0; i < users.length; i++) {
          const user = users[i];
          
          // Register each user
          mockPrismaService.$queryRawUnsafe
            .mockResolvedValueOnce([]) // findByUserEmail returns false
            .mockResolvedValueOnce([]) // findByCompanyEmail returns null
            .mockResolvedValueOnce([{ // create returns new company
              ...user.registration,
              company_id: `company-${i}-123`,
              admin_id: `admin-${i}-123`,
            }]);

          const registerResponse = await request(app.getHttpServer())
            .post('/auth/register')
            .send(user.registration)
            .expect(201);

          expect(registerResponse.body).toHaveProperty('company_id');
          expect(registerResponse.body.company_nm).toBe(user.registration.company_nm);

          // Login each user
          const mockUser = {
            id: `admin-${i}-123`,
            username: user.login.username,
            password: '$2b$10$hashedpassword',
            role: 'admin',
            email: user.login.username,
            refreshToken: null,
          };

          mockPrismaService.$queryRawUnsafe
            .mockResolvedValueOnce([mockUser]);

          jest.doMock('bcrypt', () => ({
            compare: jest.fn().mockResolvedValue(true),
          }));

          const loginResponse = await request(app.getHttpServer())
            .post('/auth/login')
            .send(user.login)
            .expect(200);

          expect(loginResponse.body).toHaveProperty('access_token');
          expect(loginResponse.body).toHaveProperty('refresh_token');
        }
      });

      it('should handle concurrent registrations', async () => {
        const concurrentRegistrations = Array.from({ length: 5 }, (_, i) => ({
          company_nm: `Concurrent Company ${i + 1}`,
          company_email: `concurrent-${i + 1}@example.com`,
          company_phone: `+${i + 1}${i + 1}${i + 1}${i + 1}${i + 1}${i + 1}${i + 1}${i + 1}${i + 1}${i + 1}`,
          domain_url: `https://concurrent-${i + 1}.com`,
          logo_url: `https://concurrent-${i + 1}.com/logo.png`,
          admin_full_nm: `Concurrent Admin ${i + 1}`,
          admin_email: `admin-concurrent-${i + 1}@example.com`,
          admin_passwd_hash: 'hashedpassword123',
          admin_phone: `+${i + 1}${i + 1}${i + 1}${i + 1}${i + 1}${i + 1}${i + 1}${i + 1}${i + 1}${i + 1}`,
          trial_days: 30,
        }));

        // Mock all database calls for concurrent requests
        for (let i = 0; i < concurrentRegistrations.length; i++) {
          mockPrismaService.$queryRawUnsafe
            .mockResolvedValueOnce([]) // findByUserEmail returns false
            .mockResolvedValueOnce([]) // findByCompanyEmail returns null
            .mockResolvedValueOnce([{ // create returns new company
              ...concurrentRegistrations[i],
              company_id: `concurrent-company-${i + 1}-123`,
              admin_id: `concurrent-admin-${i + 1}-123`,
            }]);
        }

        const promises = concurrentRegistrations.map(registration =>
          request(app.getHttpServer())
            .post('/auth/register')
            .send(registration)
            .expect(201)
        );

        const responses = await Promise.all(promises);

        responses.forEach((response, index) => {
          expect(response.body).toHaveProperty('company_id');
          expect(response.body.company_nm).toBe(concurrentRegistrations[index].company_nm);
        });
      });
    });

    // Negative Test Cases
    describe('Negative Cases', () => {
      it('should fail to login with unregistered user', async () => {
        const loginDto = {
          username: 'unregistered@example.com',
          password: 'password123',
        };

        mockPrismaService.$queryRawUnsafe
          .mockResolvedValueOnce([]); // User not found

        const response = await request(app.getHttpServer())
          .post('/auth/login')
          .send(loginDto)
          .expect(401);

        expect(response.body.message).toContain('Invalid credentials');
      });

      it('should fail to refresh with invalid token', async () => {
        const response = await request(app.getHttpServer())
          .post('/auth/refresh')
          .send({ refresh_token: 'invalid.token' })
          .expect(401);

        expect(response.body.message).toContain('invalid or expired');
      });

      it('should prevent duplicate registrations', async () => {
        const registrationDto = {
          company_nm: 'Duplicate Company',
          company_email: 'duplicate@example.com',
          company_phone: '+1234567890',
          domain_url: 'https://duplicate.com',
          logo_url: 'https://duplicate.com/logo.png',
          admin_full_nm: 'Duplicate Admin',
          admin_email: 'admin-duplicate@example.com',
          admin_passwd_hash: 'hashedpassword123',
          admin_phone: '+0987654321',
          trial_days: 30,
        };

        // First registration succeeds
        mockPrismaService.$queryRawUnsafe
          .mockResolvedValueOnce([]) // findByUserEmail returns false
          .mockResolvedValueOnce([]) // findByCompanyEmail returns null
          .mockResolvedValueOnce([{ // create returns new company
            ...registrationDto,
            company_id: 'duplicate-company-123',
            admin_id: 'duplicate-admin-123',
          }]);

        const firstResponse = await request(app.getHttpServer())
          .post('/auth/register')
          .send(registrationDto)
          .expect(201);

        expect(firstResponse.body).toHaveProperty('company_id');

        // Second registration fails (admin email already exists)
        mockPrismaService.$queryRawUnsafe
          .mockResolvedValueOnce([{ count: 1 }]); // findByUserEmail returns true

        const secondResponse = await request(app.getHttpServer())
          .post('/auth/register')
          .send(registrationDto)
          .expect(409);

        expect(secondResponse.body.message).toContain('Admin email already exists');
      });

      it('should handle malformed request bodies', async () => {
        const malformedRegistration = {
          company_nm: 'Test Company',
          // Missing required fields
          invalid_field: 'should not be here',
        };

        const response = await request(app.getHttpServer())
          .post('/auth/register')
          .send(malformedRegistration)
          .expect(400);

        expect(response.body.message).toBeDefined();
      });

      it('should handle database connection failures', async () => {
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
          .mockRejectedValueOnce(new Error('Database connection failed'));

        const response = await request(app.getHttpServer())
          .post('/auth/register')
          .send(registrationDto)
          .expect(500);

        expect(response.body.message).toContain('Failed to retrieve user information');
      });
    });

    // Edge Cases
    describe('Edge Cases', () => {
      it('should handle registration with minimal fields', async () => {
        const minimalRegistration = {
          company_nm: 'Minimal Company',
          company_email: 'minimal@example.com',
          company_phone: '+1234567890',
          domain_url: 'https://minimal.com',
          logo_url: 'https://minimal.com/logo.png',
          admin_full_nm: 'Minimal Admin',
          admin_email: 'admin-minimal@example.com',
          admin_passwd_hash: 'hashedpassword123',
        };

        mockPrismaService.$queryRawUnsafe
          .mockResolvedValueOnce([]) // findByUserEmail returns false
          .mockResolvedValueOnce([]) // findByCompanyEmail returns null
          .mockResolvedValueOnce([{ // create returns new company
            ...minimalRegistration,
            company_id: 'minimal-company-123',
            admin_id: 'minimal-admin-123',
          }]);

        const response = await request(app.getHttpServer())
          .post('/auth/register')
          .send(minimalRegistration)
          .expect(201);

        expect(response.body).toHaveProperty('company_id');
        expect(response.body.company_nm).toBe(minimalRegistration.company_nm);
      });

      it('should handle very long input fields', async () => {
        const longFieldRegistration = {
          company_nm: 'A'.repeat(255),
          company_email: 'very-long-email@example.com',
          company_phone: '+1234567890',
          domain_url: 'https://very-long-domain.com',
          logo_url: 'https://very-long-domain.com/logo.png',
          admin_full_nm: 'B'.repeat(255),
          admin_email: 'admin-very-long@example.com',
          admin_passwd_hash: 'hashedpassword123',
          admin_phone: '+0987654321',
          trial_days: 30,
        };

        mockPrismaService.$queryRawUnsafe
          .mockResolvedValueOnce([]) // findByUserEmail returns false
          .mockResolvedValueOnce([]) // findByCompanyEmail returns null
          .mockResolvedValueOnce([{ // create returns new company
            ...longFieldRegistration,
            company_id: 'long-company-123',
            admin_id: 'long-admin-123',
          }]);

        const response = await request(app.getHttpServer())
          .post('/auth/register')
          .send(longFieldRegistration)
          .expect(201);

        expect(response.body).toHaveProperty('company_id');
        expect(response.body.company_nm).toBe('A'.repeat(255));
        expect(response.body.admin_full_nm).toBe('B'.repeat(255));
      });

      it('should handle special characters in all fields', async () => {
        const specialCharRegistration = {
          company_nm: 'Test & Company™ (Special)',
          company_email: 'test+special@company.co.uk',
          company_phone: '+44-123-456-7890',
          domain_url: 'https://test-special.co.uk',
          logo_url: 'https://test-special.co.uk/logo.png',
          admin_full_nm: 'Admin O\'Connor-Smith',
          admin_email: 'admin+special@company.co.uk',
          admin_passwd_hash: 'hashedpassword123',
          admin_phone: '+44-987-654-3210',
          trial_days: 30,
        };

        mockPrismaService.$queryRawUnsafe
          .mockResolvedValueOnce([]) // findByUserEmail returns false
          .mockResolvedValueOnce([]) // findByCompanyEmail returns null
          .mockResolvedValueOnce([{ // create returns new company
            ...specialCharRegistration,
            company_id: 'special-company-123',
            admin_id: 'special-admin-123',
          }]);

        const response = await request(app.getHttpServer())
          .post('/auth/register')
          .send(specialCharRegistration)
          .expect(201);

        expect(response.body).toHaveProperty('company_id');
        expect(response.body.company_nm).toBe('Test & Company™ (Special)');
        expect(response.body.admin_full_nm).toBe('Admin O\'Connor-Smith');
      });

      it('should handle zero trial days', async () => {
        const zeroTrialRegistration = {
          company_nm: 'Zero Trial Company',
          company_email: 'zero-trial@example.com',
          company_phone: '+1234567890',
          domain_url: 'https://zero-trial.com',
          logo_url: 'https://zero-trial.com/logo.png',
          admin_full_nm: 'Zero Trial Admin',
          admin_email: 'admin-zero-trial@example.com',
          admin_passwd_hash: 'hashedpassword123',
          admin_phone: '+0987654321',
          trial_days: 0,
        };

        mockPrismaService.$queryRawUnsafe
          .mockResolvedValueOnce([]) // findByUserEmail returns false
          .mockResolvedValueOnce([]) // findByCompanyEmail returns null
          .mockResolvedValueOnce([{ // create returns new company
            ...zeroTrialRegistration,
            company_id: 'zero-trial-company-123',
            admin_id: 'zero-trial-admin-123',
          }]);

        const response = await request(app.getHttpServer())
          .post('/auth/register')
          .send(zeroTrialRegistration)
          .expect(201);

        expect(response.body).toHaveProperty('company_id');
        expect(response.body.trial_days).toBe(0);
      });

      it('should handle very large trial days', async () => {
        const largeTrialRegistration = {
          company_nm: 'Large Trial Company',
          company_email: 'large-trial@example.com',
          company_phone: '+1234567890',
          domain_url: 'https://large-trial.com',
          logo_url: 'https://large-trial.com/logo.png',
          admin_full_nm: 'Large Trial Admin',
          admin_email: 'admin-large-trial@example.com',
          admin_passwd_hash: 'hashedpassword123',
          admin_phone: '+0987654321',
          trial_days: 999999,
        };

        mockPrismaService.$queryRawUnsafe
          .mockResolvedValueOnce([]) // findByUserEmail returns false
          .mockResolvedValueOnce([]) // findByCompanyEmail returns null
          .mockResolvedValueOnce([{ // create returns new company
            ...largeTrialRegistration,
            company_id: 'large-trial-company-123',
            admin_id: 'large-trial-admin-123',
          }]);

        const response = await request(app.getHttpServer())
          .post('/auth/register')
          .send(largeTrialRegistration)
          .expect(201);

        expect(response.body).toHaveProperty('company_id');
        expect(response.body.trial_days).toBe(999999);
      });
    });
  });

  describe('Performance and Load Testing', () => {
    it('should handle multiple concurrent login requests', async () => {
      const concurrentLogins = Array.from({ length: 10 }, (_, i) => ({
        username: `user-${i + 1}@example.com`,
        password: 'password123',
      }));

      // Mock all database calls for concurrent requests
      for (let i = 0; i < concurrentLogins.length; i++) {
        const mockUser = {
          id: `user-${i + 1}-123`,
          username: concurrentLogins[i].username,
          password: '$2b$10$hashedpassword',
          role: 'admin',
          email: concurrentLogins[i].username,
          refreshToken: null,
        };

        mockPrismaService.$queryRawUnsafe
          .mockResolvedValueOnce([mockUser]);
      }

      jest.doMock('bcrypt', () => ({
        compare: jest.fn().mockResolvedValue(true),
      }));

      const promises = concurrentLogins.map(login =>
        request(app.getHttpServer())
          .post('/auth/login')
          .send(login)
          .expect(200)
      );

      const responses = await Promise.all(promises);

      responses.forEach((response, index) => {
        expect(response.body).toHaveProperty('access_token');
        expect(response.body).toHaveProperty('refresh_token');
        expect(typeof response.body.access_token).toBe('string');
        expect(typeof response.body.refresh_token).toBe('string');
      });
    });

    it('should handle rapid sequential requests', async () => {
      const sequentialRequests = Array.from({ length: 5 }, (_, i) => ({
        company_nm: `Sequential Company ${i + 1}`,
        company_email: `sequential-${i + 1}@example.com`,
        company_phone: `+${i + 1}${i + 1}${i + 1}${i + 1}${i + 1}${i + 1}${i + 1}${i + 1}${i + 1}${i + 1}`,
        domain_url: `https://sequential-${i + 1}.com`,
        logo_url: `https://sequential-${i + 1}.com/logo.png`,
        admin_full_nm: `Sequential Admin ${i + 1}`,
        admin_email: `admin-sequential-${i + 1}@example.com`,
        admin_passwd_hash: 'hashedpassword123',
        admin_phone: `+${i + 1}${i + 1}${i + 1}${i + 1}${i + 1}${i + 1}${i + 1}${i + 1}${i + 1}${i + 1}`,
        trial_days: 30,
      }));

      for (let i = 0; i < sequentialRequests.length; i++) {
        const registration = sequentialRequests[i];
        
        mockPrismaService.$queryRawUnsafe
          .mockResolvedValueOnce([]) // findByUserEmail returns false
          .mockResolvedValueOnce([]) // findByCompanyEmail returns null
          .mockResolvedValueOnce([{ // create returns new company
            ...registration,
            company_id: `sequential-company-${i + 1}-123`,
            admin_id: `sequential-admin-${i + 1}-123`,
          }]);

        const response = await request(app.getHttpServer())
          .post('/auth/register')
          .send(registration)
          .expect(201);

        expect(response.body).toHaveProperty('company_id');
        expect(response.body.company_nm).toBe(registration.company_nm);
      }
    });
  });

  describe('Security Testing', () => {
    it('should prevent SQL injection attempts', async () => {
      const sqlInjectionAttempts = [
        {
          company_nm: 'Test Company',
          company_email: 'test@company.com',
          company_phone: '+1234567890',
          domain_url: 'https://testcompany.com',
          logo_url: 'https://testcompany.com/logo.png',
          admin_full_nm: 'Admin User',
          admin_email: 'admin@testcompany.com\'; DROP TABLE users; --',
          admin_passwd_hash: 'hashedpassword123',
          admin_phone: '+0987654321',
          trial_days: 30,
        },
        {
          company_nm: 'Test Company',
          company_email: 'test@company.com',
          company_phone: '+1234567890',
          domain_url: 'https://testcompany.com',
          logo_url: 'https://testcompany.com/logo.png',
          admin_full_nm: 'Admin User',
          admin_email: 'admin@testcompany.com\' OR 1=1 --',
          admin_passwd_hash: 'hashedpassword123',
          admin_phone: '+0987654321',
          trial_days: 30,
        },
      ];

      for (const injectionAttempt of sqlInjectionAttempts) {
        mockPrismaService.$queryRawUnsafe
          .mockResolvedValueOnce([]) // findByUserEmail returns false
          .mockResolvedValueOnce([]) // findByCompanyEmail returns null
          .mockResolvedValueOnce([{ // create returns new company
            ...injectionAttempt,
            company_id: 'injection-company-123',
            admin_id: 'injection-admin-123',
          }]);

        const response = await request(app.getHttpServer())
          .post('/auth/register')
          .send(injectionAttempt)
          .expect(201);

        // The system should handle the injection attempt safely
        expect(response.body).toHaveProperty('company_id');
        expect(response.body.admin_email).toBe(injectionAttempt.admin_email);
      }
    });

    it('should handle XSS attempts in input fields', async () => {
      const xssAttempts = [
        {
          company_nm: '<script>alert("XSS")</script>',
          company_email: 'test@company.com',
          company_phone: '+1234567890',
          domain_url: 'https://testcompany.com',
          logo_url: 'https://testcompany.com/logo.png',
          admin_full_nm: '<img src=x onerror=alert("XSS")>',
          admin_email: 'admin@testcompany.com',
          admin_passwd_hash: 'hashedpassword123',
          admin_phone: '+0987654321',
          trial_days: 30,
        },
      ];

      for (const xssAttempt of xssAttempts) {
        mockPrismaService.$queryRawUnsafe
          .mockResolvedValueOnce([]) // findByUserEmail returns false
          .mockResolvedValueOnce([]) // findByCompanyEmail returns null
          .mockResolvedValueOnce([{ // create returns new company
            ...xssAttempt,
            company_id: 'xss-company-123',
            admin_id: 'xss-admin-123',
          }]);

        const response = await request(app.getHttpServer())
          .post('/auth/register')
          .send(xssAttempt)
          .expect(201);

        // The system should handle the XSS attempt safely
        expect(response.body).toHaveProperty('company_id');
        expect(response.body.company_nm).toBe(xssAttempt.company_nm);
        expect(response.body.admin_full_nm).toBe(xssAttempt.admin_full_nm);
      }
    });

    it('should handle malicious JWT tokens', async () => {
      const maliciousTokens = [
        'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c',
        'malformed.jwt.token',
        'totally-not-a-jwt-token',
        '',
        null,
        undefined,
      ];

      for (const token of maliciousTokens) {
        const response = await request(app.getHttpServer())
          .post('/auth/refresh')
          .send({ refresh_token: token })
          .expect(401);

        expect(response.body.message).toContain('invalid or expired');
      }
    });
  });
});
