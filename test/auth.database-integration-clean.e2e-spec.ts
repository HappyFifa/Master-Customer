import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AuthModule } from '../src/features/auth/auth.module';
import { PrismaService } from '../src/core/services/prisma.service';
import { ConfigModule } from '@nestjs/config';
import * as bcrypt from 'bcrypt';

describe('Auth Database Integration Tests (Clean)', () => {
  let app: INestApplication;
  let prisma: PrismaService;

  const generateTestData = (suffix: string = Date.now().toString()) => ({
    company_nm: `DB Test Company ${suffix}`,
    company_email: `db.company.${suffix}@test.com`,
    company_phone: '+1234567890',
    domain_url: `https://db-test${suffix}.com`,
    logo_url: `https://db-test${suffix}.com/logo.png`,
    admin_full_nm: 'DB Test Admin',
    admin_email: `db.admin.${suffix}@test.com`,
    admin_passwd_hash: 'DBTestPassword123!',
    admin_phone: '+1234567891',
    trial_days: 30,
  });

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({ isGlobal: true }),
        AuthModule,
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }));

    prisma = moduleFixture.get<PrismaService>(PrismaService);
    await app.init();
  });

  beforeEach(async () => {
    // Clean database before each test - use raw queries to handle foreign keys
    try {
      // Delete in correct order to handle foreign key constraints
      await prisma.$executeRaw`DELETE FROM company.tb_t_onboarding_progress WHERE company_id LIKE '%test%' OR company_id IN (
        SELECT company_id FROM company.tb_m_company WHERE company_email LIKE '%@test.com%'
      )`;
      
      await prisma.$executeRaw`DELETE FROM company.tb_m_user WHERE email LIKE '%@test.com%'`;
      
      await prisma.$executeRaw`DELETE FROM company.tb_m_company WHERE company_email LIKE '%@test.com%'`;
    } catch (error) {
      console.warn('Cleanup warning:', error.message);
    }
  });

  afterAll(async () => {
    // Final cleanup - use raw queries to handle foreign keys
    try {
      // Delete in correct order to handle foreign key constraints
      await prisma.$executeRaw`DELETE FROM company.tb_t_onboarding_progress WHERE company_id LIKE '%test%' OR company_id IN (
        SELECT company_id FROM company.tb_m_company WHERE company_email LIKE '%@test.com%'
      )`;
      
      await prisma.$executeRaw`DELETE FROM company.tb_m_user WHERE email LIKE '%@test.com%'`;
      
      await prisma.$executeRaw`DELETE FROM company.tb_m_company WHERE company_email LIKE '%@test.com%'`;
    } catch (error) {
      console.warn('Final cleanup warning:', error.message);
    } finally {
      await prisma.$disconnect();
      await app.close();
    }
  });

  describe('Registration Database Integration', () => {
    describe('Positive Database Tests', () => {
      it('should persist company data correctly in database', async () => {
        const testData = generateTestData('persist-company');

        const response = await request(app.getHttpServer())
          .post('/auth/register')
          .send(testData)
          .expect(201);

        expect(response.body).toHaveProperty('company_id');

        // Verify company data in database using camelCase (Prisma schema)
        const company = await prisma.company.findUnique({
          where: { companyId: response.body.company_id },
        });

        expect(company).toBeTruthy();
        expect(company!.companyNm).toBe(testData.company_nm);
        expect(company!.companyEmail).toBe(testData.company_email);
        expect(company!.companyPhone).toBe(testData.company_phone);
        expect(company!.domainUrl).toBe(testData.domain_url);
        expect(company!.logoUrl).toBe(testData.logo_url);
        expect(company!.createdDt).toBeInstanceOf(Date);
        expect(company!.isDeleted).toBe(false);
        expect(company!.subscriptionSts).toBe('trial');
      });

      it('should persist admin user data correctly in database', async () => {
        const testData = generateTestData('persist-admin');

        const response = await request(app.getHttpServer())
          .post('/auth/register')
          .send(testData)
          .expect(201);

        expect(response.body).toHaveProperty('admin_id');

        // Verify admin user data in database using camelCase (Prisma schema)
        const user = await prisma.user.findUnique({
          where: { userId: response.body.admin_id },
        });

        expect(user).toBeTruthy();
        expect(user!.email).toBe(testData.admin_email);
        expect(user!.fullName).toBe(testData.admin_full_nm);
        expect(user!.phone).toBe(testData.admin_phone);
        expect(user!.roleCd).toBe('admin');
        expect(user!.companyId).toBe(response.body.company_id);
        expect(user!.createdDt).toBeInstanceOf(Date);
        expect(user!.isDeleted).toBe(false);
      });

      it('should hash password correctly in database', async () => {
        const testData = generateTestData('hash-password');

        const response = await request(app.getHttpServer())
          .post('/auth/register')
          .send(testData)
          .expect(201);

        // Verify password is hashed in database
        const user = await prisma.user.findUnique({
          where: { userId: response.body.admin_id },
        });

        expect(user!.passwordHash).toBeTruthy();
        expect(user!.passwordHash).not.toBe(testData.admin_passwd_hash);
        expect(user!.passwordHash.length).toBeGreaterThan(50); // Bcrypt hash length

        // Verify password can be compared
        const isValidPassword = await bcrypt.compare(
          testData.admin_passwd_hash,
          user!.passwordHash
        );
        expect(isValidPassword).toBeTruthy();
      });

      it('should maintain referential integrity between company and user', async () => {
        const testData = generateTestData('referential-integrity');

        const response = await request(app.getHttpServer())
          .post('/auth/register')
          .send(testData)
          .expect(201);

        // Verify foreign key relationship
        const user = await prisma.user.findUnique({
          where: { userId: response.body.admin_id },
          include: { company: true },
        });

        expect(user).toBeTruthy();
        expect(user!.company).toBeTruthy();
        expect(user!.companyId).toBe(user!.company.companyId);
        expect(user!.company.companyNm).toBe(testData.company_nm);
      });

      it('should handle optional fields correctly in database', async () => {
        const { trial_days, admin_phone, company_phone, ...minimalData } = generateTestData('optional-fields');

        const response = await request(app.getHttpServer())
          .post('/auth/register')
          .send(minimalData)
          .expect(201);

        const company = await prisma.company.findUnique({
          where: { companyId: response.body.company_id },
        });

        const user = await prisma.user.findUnique({
          where: { userId: response.body.admin_id },
        });

        // Optional fields should be null
        expect(company!.companyPhone).toBeNull();
        expect(user!.phone).toBeNull();
      });
    });

    describe('Negative Database Tests', () => {
      it('should enforce unique constraint on company email', async () => {
        const testData = generateTestData('unique-company-email');

        // First registration should succeed
        await request(app.getHttpServer())
          .post('/auth/register')
          .send(testData)
          .expect(201);

        // Second registration with same company email should fail
        const response = await request(app.getHttpServer())
          .post('/auth/register')
          .send(testData)
          .expect(409);

        expect(response.body.message).toContain('already exists');

        // Verify only one company was created
        const companies = await prisma.company.findMany({
          where: { companyEmail: testData.company_email },
        });
        expect(companies).toHaveLength(1);
      });

      it('should enforce unique constraint on admin email', async () => {
        const testData1 = generateTestData('unique-admin-email-1');
        const testData2 = generateTestData('unique-admin-email-2');
        testData2.admin_email = testData1.admin_email; // Same admin email

        // First registration should succeed
        await request(app.getHttpServer())
          .post('/auth/register')
          .send(testData1)
          .expect(201);

        // Second registration with same admin email should fail
        const response = await request(app.getHttpServer())
          .post('/auth/register')
          .send(testData2)
          .expect(409);

        expect(response.body.message).toContain('already exists');

        // Verify only one user with that email exists
        const users = await prisma.user.findMany({
          where: { email: testData1.admin_email },
        });
        expect(users).toHaveLength(1);
      });

      it('should handle validation errors before database insertion', async () => {
        const testData = generateTestData('constraint-violation');
        testData.company_email = 'invalid-email-format'; // This should fail validation before DB

        const response = await request(app.getHttpServer())
          .post('/auth/register')
          .send(testData)
          .expect(400);

        // Verify no partial data was saved
        const companies = await prisma.company.findMany({
          where: { companyNm: testData.company_nm },
        });
        expect(companies).toHaveLength(0);

        const users = await prisma.user.findMany({
          where: { fullName: testData.admin_full_nm },
        });
        expect(users).toHaveLength(0);
      });
    });

    describe('Edge Database Tests', () => {
      it('should handle special characters in database fields', async () => {
        const testData = generateTestData('special-chars');
        testData.company_nm = 'Test & Company Ltd. (2024) - Special!';
        testData.admin_full_nm = 'José María O\'Connor-Smith';

        const response = await request(app.getHttpServer())
          .post('/auth/register')
          .send(testData)
          .expect(201);

        const company = await prisma.company.findUnique({
          where: { companyId: response.body.company_id },
        });

        const user = await prisma.user.findUnique({
          where: { userId: response.body.admin_id },
        });

        expect(company!.companyNm).toBe(testData.company_nm);
        expect(user!.fullName).toBe(testData.admin_full_nm);
      });

      it('should handle Unicode characters in database', async () => {
        const testData = generateTestData('unicode');
        testData.company_nm = '测试公司 Test 株式会社 Тест';
        testData.admin_full_nm = 'Αλέξανδρος Müller José 田中';

        const response = await request(app.getHttpServer())
          .post('/auth/register')
          .send(testData)
          .expect(201);

        const company = await prisma.company.findUnique({
          where: { companyId: response.body.company_id },
        });

        const user = await prisma.user.findUnique({
          where: { userId: response.body.admin_id },
        });

        expect(company!.companyNm).toBe(testData.company_nm);
        expect(user!.fullName).toBe(testData.admin_full_nm);
      });
    });
  });

  describe('Login Database Integration', () => {
    let registeredUser: any;

    beforeEach(async () => {
      // Create a user for login tests
      const testData = generateTestData('login-db-test');
      
      const response = await request(app.getHttpServer())
        .post('/auth/register')
        .send(testData)
        .expect(201);

      registeredUser = {
        ...testData,
        company_id: response.body.company_id,
        admin_id: response.body.admin_id,
      };
    });

    describe('Positive Login Database Tests', () => {
      it('should verify user credentials against database', async () => {
        const loginData = {
          username: registeredUser.admin_email,
          password: registeredUser.admin_passwd_hash,
        };

        const response = await request(app.getHttpServer())
          .post('/auth/login')
          .send(loginData)
          .expect(200);

        expect(response.body).toHaveProperty('access_token');
        expect(response.body).toHaveProperty('refresh_token');

        // Verify user data is properly retrieved from database
        const user = await prisma.user.findUnique({
          where: { email: registeredUser.admin_email },
          include: { company: true },
        });

        expect(user).toBeTruthy();
        expect(user!.email).toBe(registeredUser.admin_email);
      });

      it('should update lastLoginDt in database on successful login', async () => {
        const loginData = {
          username: registeredUser.admin_email,
          password: registeredUser.admin_passwd_hash,
        };

        // Get initial lastLoginDt
        const userBefore = await prisma.user.findUnique({
          where: { email: registeredUser.admin_email },
        });

        await request(app.getHttpServer())
          .post('/auth/login')
          .send(loginData)
          .expect(200);

        // Check if lastLoginDt was updated
        const userAfter = await prisma.user.findUnique({
          where: { email: registeredUser.admin_email },
        });

        if (userBefore!.lastLoginDt) {
          expect(userAfter!.lastLoginDt!.getTime()).toBeGreaterThan(userBefore!.lastLoginDt.getTime());
        } else {
          expect(userAfter!.lastLoginDt).toBeTruthy();
        }
      });
    });

    describe('Negative Login Database Tests', () => {
      it('should reject login with non-existent email from database', async () => {
        const loginData = {
          username: 'nonexistent@test.com',
          password: 'SomePassword123!',
        };

        const response = await request(app.getHttpServer())
          .post('/auth/login')
          .send(loginData)
          .expect(401);

        expect(response.body.message).toContain('Invalid credentials');

        // Verify user does not exist in database
        const user = await prisma.user.findUnique({
          where: { email: loginData.username },
        });

        expect(user).toBeNull();
      });

      it('should reject login with wrong password from database', async () => {
        const loginData = {
          email: registeredUser.admin_email,
          password: 'WrongPassword123!',
        };

        const response = await request(app.getHttpServer())
          .post('/auth/login')
          .send(loginData)
          .expect(401);

        expect(response.body.message).toContain('Invalid credentials');

        // Verify user exists but password doesn't match
        const user = await prisma.user.findUnique({
          where: { email: loginData.email },
        });

        expect(user).toBeTruthy();
        const isValidPassword = await bcrypt.compare(loginData.password, user!.passwordHash);
        expect(isValidPassword).toBeFalsy();
      });

      it('should reject login for deleted user from database', async () => {
        // Mark user as deleted in database
        await prisma.user.update({
          where: { userId: registeredUser.admin_id },
          data: { isDeleted: true },
        });

        const loginData = {
          email: registeredUser.admin_email,
          password: registeredUser.admin_passwd_hash,
        };

        const response = await request(app.getHttpServer())
          .post('/auth/login')
          .send(loginData)
          .expect(401);

        expect(response.body.message).toContain('Invalid credentials');
      });
    });
  });

  describe('Refresh Token Database Integration', () => {
    let userTokens: any;

    beforeEach(async () => {
      // Create user and get tokens
      const testData = generateTestData('refresh-db-test');
      
      await request(app.getHttpServer())
        .post('/auth/register')
        .send(testData)
        .expect(201);

      const loginResponse = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: testData.admin_email,
          password: testData.admin_passwd_hash,
        })
        .expect(200);

      userTokens = {
        ...testData,
        access_token: loginResponse.body.access_token,
        refresh_token: loginResponse.body.refresh_token,
      };
    });

    describe('Positive Refresh Database Tests', () => {
      it('should generate new tokens using valid refresh token from database', async () => {
        const response = await request(app.getHttpServer())
          .post('/auth/refresh')
          .send({ refresh_token: userTokens.refresh_token })
          .expect(200);

        expect(response.body).toHaveProperty('access_token');
        expect(response.body).toHaveProperty('refresh_token');
        expect(response.body.access_token).not.toBe(userTokens.access_token);
        expect(response.body.refresh_token).not.toBe(userTokens.refresh_token);
      });
    });

    describe('Negative Refresh Database Tests', () => {
      it('should reject invalid refresh token', async () => {
        const response = await request(app.getHttpServer())
          .post('/auth/refresh')
          .send({ refresh_token: 'invalid-refresh-token' })
          .expect(401);

        expect(response.body.message).toContain('Invalid refresh token');
      });

      it('should reject refresh token for deleted user', async () => {
        // Mark user as deleted
        const user = await prisma.user.findUnique({
          where: { email: userTokens.admin_email },
        });

        await prisma.user.update({
          where: { userId: user!.userId },
          data: { isDeleted: true },
        });

        const response = await request(app.getHttpServer())
          .post('/auth/refresh')
          .send({ refresh_token: userTokens.refresh_token })
          .expect(401);

        expect(response.body.message).toContain('Invalid refresh token');
      });
    });
  });
});
