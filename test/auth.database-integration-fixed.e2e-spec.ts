import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AuthModule } from '../src/features/auth/auth.module';
import { PrismaService } from '../src/core/services/prisma.service';
import { ConfigModule } from '@nestjs/config';
import * as bcrypt from 'bcrypt';

describe('Auth Database Integration Tests (Fixed)', () => {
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
        expect(response.body).toHaveProperty('admin_id');

        const company = await prisma.company.findUnique({
          where: { companyId: response.body.company_id },
        });

        expect(company).toBeTruthy();
        expect(company!.companyNm).toBe(testData.company_nm);
        expect(company!.companyEmail).toBe(testData.company_email);
        expect(company!.companyPhone).toBe(testData.company_phone);
        expect(company!.domainUrl).toBe(testData.domain_url);
        expect(company!.logoUrl).toBe(testData.logo_url);
      });

      it('should persist admin user data correctly in database', async () => {
        const testData = generateTestData('persist-admin');

        const response = await request(app.getHttpServer())
          .post('/auth/register')
          .send(testData)
          .expect(201);

        expect(response.body).toHaveProperty('admin_id');

        const user = await prisma.user.findUnique({
          where: { userId: response.body.admin_id },
        });

        expect(user).toBeTruthy();
        expect(user!.email).toBe(testData.admin_email);
        expect(user!.fullName).toBe(testData.admin_full_nm);
        expect(user!.phone).toBe(testData.admin_phone);
        expect(user!.roleCd).toBe('admin');
        expect(user!.isVerified).toBe(false);
        expect(user!.companyId).toBe(response.body.company_id);
      });

      it('should hash password correctly in database', async () => {
        const testData = generateTestData('hash-password');

        const response = await request(app.getHttpServer())
          .post('/auth/register')
          .send(testData)
          .expect(201);

        const user = await prisma.user.findUnique({
          where: { userId: response.body.admin_id },
        });

        expect(user).toBeTruthy();
        expect(user!.passwordHash).not.toBe(testData.admin_passwd_hash);
        
        // Verify password can be verified with bcrypt
        const isPasswordValid = await bcrypt.compare(testData.admin_passwd_hash, user!.passwordHash);
        expect(isPasswordValid).toBe(true);
      });

      it('should maintain referential integrity between company and user', async () => {
        const testData = generateTestData('referential-integrity');

        const response = await request(app.getHttpServer())
          .post('/auth/register')
          .send(testData)
          .expect(201);

        const company = await prisma.company.findUnique({
          where: { companyId: response.body.company_id },
          include: { users: true },
        });

        const user = await prisma.user.findUnique({
          where: { userId: response.body.admin_id },
          include: { company: true },
        });

        expect(company).toBeTruthy();
        expect(user).toBeTruthy();
        expect(company!.users).toHaveLength(1);
        expect(company!.users[0].userId).toBe(response.body.admin_id);
        expect(user!.company.companyId).toBe(response.body.company_id);
      });
    });

    describe('Negative Database Tests', () => {
      it('should enforce unique constraint on company email', async () => {
        const testData1 = generateTestData('unique-company-1');
        
        // First registration should succeed
        await request(app.getHttpServer())
          .post('/auth/register')
          .send(testData1)
          .expect(201);

        // Second registration with same company email should fail
        const testData2 = { ...generateTestData('unique-company-2'), company_email: testData1.company_email };
        
        const response = await request(app.getHttpServer())
          .post('/auth/register')
          .send(testData2)
          .expect(409);

        expect(response.body.message).toContain('Company email already exists');

        // Verify only one company was created
        const companies = await prisma.company.findMany({
          where: { companyEmail: testData1.company_email },
        });

        expect(companies).toHaveLength(1);
      });

      it('should enforce unique constraint on admin email', async () => {
        const testData1 = generateTestData('unique-admin-1');
        
        // First registration should succeed
        await request(app.getHttpServer())
          .post('/auth/register')
          .send(testData1)
          .expect(201);

        // Second registration with same admin email should fail
        const testData2 = { ...generateTestData('unique-admin-2'), admin_email: testData1.admin_email };
        
        const response = await request(app.getHttpServer())
          .post('/auth/register')
          .send(testData2)
          .expect(409);

        expect(response.body.message).toContain('Admin email already exists');

        // Verify only one user with that email exists
        const users = await prisma.user.findMany({
          where: { email: testData1.admin_email },
        });

        expect(users).toHaveLength(1);
      });

      it('should handle validation errors before database insertion', async () => {
        const invalidData = {
          company_nm: '', // Empty name should fail validation
          company_email: 'invalid-email',
          company_phone: '+1234567890',
          domain_url: 'https://test.com',
          logo_url: 'https://test.com/logo.png',
          admin_full_nm: 'Test Admin',
          admin_email: 'admin@test.com',
          admin_passwd_hash: 'TestPassword123!',
          admin_phone: '+1234567891',
          trial_days: 30,
        };

        await request(app.getHttpServer())
          .post('/auth/register')
          .send(invalidData)
          .expect(400);

        // Verify no data was inserted into database
        const companies = await prisma.company.findMany({
          where: { companyEmail: invalidData.company_email },
        });

        const users = await prisma.user.findMany({
          where: { email: invalidData.admin_email },
        });

        expect(companies).toHaveLength(0);
        expect(users).toHaveLength(0);
      });
    });

    describe('Edge Database Tests', () => {
      it('should handle special characters in database fields', async () => {
        const testData = generateTestData('special-chars');
        testData.company_nm = 'Test Company & Co. (Special Chars!)';
        testData.admin_full_nm = "O'Reilly & Associates (Test)";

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
        testData.company_nm = 'Test Company 中文 عربي русский';
        testData.admin_full_nm = 'Admin Name 日本語 한국어';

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

        // Verify user data is properly retrieved from database
        const user = await prisma.user.findUnique({
          where: { email: registeredUser.admin_email },
          include: { company: true },
        });

        expect(user).toBeTruthy();
        expect(user!.email).toBe(registeredUser.admin_email);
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

        // Verify this email doesn't exist in database
        const user = await prisma.user.findUnique({
          where: { email: 'nonexistent@test.com' },
        });

        expect(user).toBeNull();
      });

      it('should reject login with wrong password from database', async () => {
        const loginData = {
          username: registeredUser.admin_email,
          password: 'WrongPassword123!',
        };

        const response = await request(app.getHttpServer())
          .post('/auth/login')
          .send(loginData)
          .expect(401);

        expect(response.body.message).toContain('Invalid credentials');

        // Verify user exists but password was wrong
        const user = await prisma.user.findUnique({
          where: { email: registeredUser.admin_email },
        });

        expect(user).toBeTruthy();
        
        // Verify the wrong password doesn't match
        const isPasswordValid = await bcrypt.compare('WrongPassword123!', user!.passwordHash);
        expect(isPasswordValid).toBe(false);
      });
    });
  });

  describe('Refresh Token Database Integration', () => {
    let userTokens: any;

    beforeEach(async () => {
      // Register and login to get tokens
      const testData = generateTestData('refresh-db-test');
      const registerResponse = await request(app.getHttpServer())
        .post('/auth/register')
        .send(testData)
        .expect(201);

      const loginResponse = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          username: testData.admin_email,
          password: testData.admin_passwd_hash,
        })
        .expect(200);

      userTokens = {
        ...testData,
        company_id: registerResponse.body.company_id,
        admin_id: registerResponse.body.admin_id,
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
        expect(response.body.access_token).toBeDefined();
        expect(response.body.access_token).not.toBe(userTokens.access_token);

        // Verify user still exists in database
        const user = await prisma.user.findUnique({
          where: { email: userTokens.admin_email },
        });

        expect(user).toBeTruthy();
      });
    });

    describe('Negative Refresh Database Tests', () => {
      it('should reject invalid refresh token', async () => {
        const response = await request(app.getHttpServer())
          .post('/auth/refresh')
          .send({ refresh_token: 'invalid.refresh.token' })
          .expect(401);

        expect(response.body.message).toContain('Refresh token invalid or expired');
      });
    });
  });
});
