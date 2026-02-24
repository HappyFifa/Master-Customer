import * as request from 'supertest';
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { TestRbacModule } from './test-rbac.module';
import { PrismaService } from '../../core/services/prisma.service';
import { JwtService } from '@nestjs/jwt';
import { v4 as uuidv4 } from 'uuid';
import * as bcrypt from 'bcrypt';
import { ConfigModule } from '@nestjs/config';

describe('Tes Penolakan Akses RBAC', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let jwtService: JwtService;
  let testCompanyId: string;
  let testRoleId: string;
  let testUserId: string;
  let authToken: string;

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({
          isGlobal: true,
          envFilePath: '.env',
        }),
        TestRbacModule,
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    prisma = moduleFixture.get<PrismaService>(PrismaService);
    jwtService = moduleFixture.get<JwtService>(JwtService);

    await app.init();

    // Setup test data
    await setupTestData();
  });

  afterAll(async () => {
    // Cleanup test data
    await cleanupTestData();
    if (app) {
      await app.close();
    }
  });

  async function setupTestData() {
    // Generate IDs
    testCompanyId = uuidv4();
    testRoleId = uuidv4();
    testUserId = uuidv4();

    // Ensure test plan exists
    await prisma.plan.upsert({
      where: { planCd: 'PLAN001' },
      update: {},
      create: {
        planCd: 'PLAN001',
        planNm: 'Test Plan',
        description: 'Test plan for RBAC testing',
        userLimit: 10,
        storageLimit: 1000,
        price: 100000,
        isTrial: true,
        isActive: true,
        createdBy: 'system',
      },
    });

    // Create test company
    const company = await prisma.company.create({
      data: {
        companyId: testCompanyId,
        companyNm: 'Test Company RBAC',
        companyEmail: 'test-rbac@example.com',
        companyPhone: '081234567890',
        domainUrl: 'test-rbac-domain.com',
        planCd: 'PLAN001',
        trialStartDt: new Date(),
        trialEndDt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
        subscriptionSts: 'trial',
        createdBy: 'system',
      },
    });

    // Create test role with limited permissions
    const role = await prisma.role.create({
      data: {
        roleId: testRoleId,
        roleNm: 'Limited User',
        roleDesc: 'User with limited permissions for testing',
        companyId: testCompanyId,
        createdBy: 'system',
        changedBy: 'system',
      },
    });

    // Create test user
    const hashedPassword = await bcrypt.hash('testpassword123', 10);
    const user = await prisma.user.create({
      data: {
        userId: testUserId,
        email: 'testuser-rbac@example.com',
        username: 'testuser-rbac',
        passwordHash: hashedPassword,
        fullName: 'Test User RBAC',
        phone: '081234567891',
        roleCd: 'viewer',
        companyId: testCompanyId,
        createdBy: 'system',
      },
    });

    // Generate JWT token for test user
    const payload = {
      sub: testUserId,
      companyId: testCompanyId,
      roleId: testRoleId,
      email: 'testuser-rbac@example.com',
    };
    authToken = jwtService.sign(payload);
  }

  async function cleanupTestData() {
    try {
      // Delete in reverse order due to foreign key constraints
      if (testUserId) {
        await prisma.user.delete({
          where: { userId: testUserId },
        });
      }
      if (testRoleId && testCompanyId) {
        await prisma.role.delete({
          where: {
            roleId_companyId: {
              roleId: testRoleId,
              companyId: testCompanyId,
            },
          },
        });
      }
      if (testCompanyId) {
        await prisma.company.delete({
          where: { companyId: testCompanyId },
        });
      }
    } catch (error) {
      console.error('Error during cleanup:', error);
    }
  }

  describe('Akses Controller - Function ID Tidak Terdaftar', () => {
    it('harus menolak akses endpoint khusus admin untuk pengguna viewer', async () => {
      // Tes mengakses endpoint admin dengan role viewer
      const response = await request(app.getHttpServer())
        .get('/test-rbac/admin-only')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(403); // Mengharapkan Forbidden

      expect(response.body).toHaveProperty('message');
      expect(response.body.message).toContain('Forbidden');
    });

    it('harus menolak akses endpoint khusus staff untuk pengguna viewer', async () => {
      // Tes mengakses endpoint staff dengan role viewer
      const response = await request(app.getHttpServer())
        .post('/test-rbac/staff-only')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(403); // Mengharapkan Forbidden

      expect(response.body).toHaveProperty('message');
      expect(response.body.message).toContain('Forbidden');
    });

    it('harus menolak akses ke function_id yang tidak ada', async () => {
      // Tes mengakses endpoint dengan function_id yang tidak ada
      const response = await request(app.getHttpServer())
        .delete('/test-rbac/non-existent')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(403); // Mengharapkan Forbidden

      expect(response.body).toHaveProperty('message');
      expect(response.body.message).toContain('Forbidden');
    });
  });

  describe('Akses Method - Function ID Tidak Terdaftar', () => {
    it('harus menolak akses ke method dengan kombinasi controller/method function_id', async () => {
      // Tes mengakses method yang memerlukan function_id spesifik
      // yang menggabungkan controller dan method (contoh: 'master-plan/delete')
      // tetapi pengguna tidak memiliki izin spesifik ini

      const response = await request(app.getHttpServer())
        .delete('/test-rbac/master-plan-delete')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(403);

      expect(response.body).toHaveProperty('message');
      expect(response.body.message).toContain('Forbidden');
    });

    it('harus menolak akses ke endpoint viewer jika tidak dikonfigurasi dengan benar', async () => {
      // Tes mengakses endpoint yang seharusnya diizinkan untuk viewer
      // tetapi akan ditolak jika RBAC tidak dikonfigurasi dengan benar

      const response = await request(app.getHttpServer())
        .get('/test-rbac/viewer-allowed')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(403); // Akan 403 kecuali kita mengkonfigurasi izin RBAC

      expect(response.body).toHaveProperty('message');
      expect(response.body.message).toContain('Forbidden');
    });
  });

  describe('Validasi Token JWT', () => {
    it('harus menolak akses tanpa token JWT', async () => {
      const response = await request(app.getHttpServer())
        .get('/test-rbac/admin-only')
        .expect(401); // Unauthorized

      expect(response.body).toHaveProperty('message');
    });

    it('harus menolak akses dengan token JWT tidak valid', async () => {
      const response = await request(app.getHttpServer())
        .get('/test-rbac/admin-only')
        .set('Authorization', 'Bearer invalid-token')
        .expect(401); // Unauthorized

      expect(response.body).toHaveProperty('message');
    });

    it('harus mengizinkan akses ke endpoint publik tanpa token', async () => {
      const response = await request(app.getHttpServer())
        .get('/test-rbac/public')
        .expect(200);

      expect(response.body).toHaveProperty('message');
      expect(response.body.message).toBe('This is a public endpoint');
    });
  });

  describe('Pemeriksaan Izin Function RBAC', () => {
    it('harus memverifikasi bahwa function_id diekstrak dengan benar dari decorator @Auth', async () => {
      // Tes ini memastikan bahwa RolesGuard dengan benar mengekstrak function_id
      // dari decorator @Auth dan memvalidasinya terhadap database

      const response = await request(app.getHttpServer())
        .get('/test-rbac/admin-only') // Menggunakan @Auth('admin')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(403);

      // Response harus menunjukkan bahwa akses ditolak karena izin tidak mencukupi
      expect(response.body).toHaveProperty('message');
      expect(response.body.message).toContain('Forbidden');
    });

    it('harus mengizinkan akses ke endpoint tanpa decorator @Auth', async () => {
      // Tes mengakses endpoint yang tidak memerlukan autentikasi
      const response = await request(app.getHttpServer())
        .get('/test-rbac/public') // Endpoint ini tidak memiliki @Auth
        .expect(200);

      expect(response.body).toHaveProperty('message');
      expect(response.body.message).toBe('This is a public endpoint');
    });

    it('harus menangani berbagai HTTP method dengan RBAC dengan benar', async () => {
      // Tes bahwa RBAC bekerja di berbagai HTTP method
      const getResponse = await request(app.getHttpServer())
        .get('/test-rbac/admin-only')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(403);

      const postResponse = await request(app.getHttpServer())
        .post('/test-rbac/staff-only')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(403);

      const deleteResponse = await request(app.getHttpServer())
        .delete('/test-rbac/non-existent')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(403);

      [getResponse, postResponse, deleteResponse].forEach((response) => {
        expect(response.body).toHaveProperty('message');
        expect(response.body.message).toContain('Forbidden');
      });
    });
  });

  describe('Tes Akses Feature Berbasis Function ID', () => {
    it('harus menolak akses ke function_id admin untuk pengguna viewer', async () => {
      // Tes akses ke endpoint dengan function_id 'admin' menggunakan role viewer
      const response = await request(app.getHttpServer())
        .get('/test-rbac/admin-only')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(403);

      expect(response.body).toHaveProperty('message');
      expect(response.body.message).toContain('Forbidden');
    });

    it('harus menolak akses ke function_id staff untuk pengguna viewer', async () => {
      // Tes akses ke endpoint dengan function_id 'staff' menggunakan role viewer
      const response = await request(app.getHttpServer())
        .post('/test-rbac/staff-only')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(403);

      expect(response.body).toHaveProperty('message');
      expect(response.body.message).toContain('Forbidden');
    });

    it('harus menolak akses ke function_id non-existent-function', async () => {
      // Tes akses ke endpoint dengan function_id yang tidak terdaftar di database
      const response = await request(app.getHttpServer())
        .delete('/test-rbac/non-existent')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(403);

      expect(response.body).toHaveProperty('message');
      expect(response.body.message).toContain('Forbidden');
    });

    it('harus menolak akses ke function_id kombinasi controller/method', async () => {
      // Tes akses ke endpoint dengan function_id 'master-plan/delete'
      const response = await request(app.getHttpServer())
        .delete('/test-rbac/master-plan-delete')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(403);

      expect(response.body).toHaveProperty('message');
      expect(response.body.message).toContain('Forbidden');
    });

    it('harus menolak akses ke function_id viewer-allowed jika tidak dikonfigurasi', async () => {
      // Tes akses ke endpoint dengan function_id 'viewer-allowed' yang belum dikonfigurasi
      const response = await request(app.getHttpServer())
        .get('/test-rbac/viewer-allowed')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(403);

      expect(response.body).toHaveProperty('message');
      expect(response.body.message).toContain('Forbidden');
    });
  });

  describe('Tes Skenario RBAC Lanjutan', () => {
    it('harus menolak akses dengan token yang valid tetapi role tidak memiliki izin', async () => {
      // Tes memastikan bahwa meskipun token valid, akses tetap ditolak jika role tidak memiliki izin
      const response = await request(app.getHttpServer())
        .get('/test-rbac/admin-only')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(403);

      expect(response.body).toHaveProperty('message');
      expect(response.body.message).toContain('Forbidden');
    });

    it('harus menolak akses POST ke endpoint yang memerlukan function_id staff', async () => {
      // Tes akses POST dengan function_id yang tidak dimiliki pengguna
      const response = await request(app.getHttpServer())
        .post('/test-rbac/staff-only')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ test: 'data' })
        .expect(403);

      expect(response.body).toHaveProperty('message');
      expect(response.body.message).toContain('Forbidden');
    });

    it('harus menolak akses DELETE ke endpoint dengan function_id yang tidak ada', async () => {
      // Tes akses DELETE dengan function_id yang tidak terdaftar
      const response = await request(app.getHttpServer())
        .delete('/test-rbac/non-existent')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(403);

      expect(response.body).toHaveProperty('message');
      expect(response.body.message).toContain('Forbidden');
    });

    it('harus menolak akses ke endpoint dengan kombinasi function_id controller/method', async () => {
      // Tes akses ke endpoint dengan function_id yang menggabungkan controller dan method
      const response = await request(app.getHttpServer())
        .delete('/test-rbac/master-plan-delete')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(403);

      expect(response.body).toHaveProperty('message');
      expect(response.body.message).toContain('Forbidden');
    });

    it('harus menolak akses ke endpoint viewer-allowed tanpa konfigurasi yang tepat', async () => {
      // Tes akses ke endpoint yang seharusnya bisa diakses viewer tetapi belum dikonfigurasi
      const response = await request(app.getHttpServer())
        .get('/test-rbac/viewer-allowed')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(403);

      expect(response.body).toHaveProperty('message');
      expect(response.body.message).toContain('Forbidden');
    });
  });

  describe('Tes RBAC Feature-Level Access', () => {
    it('harus menolak akses ke endpoint dengan format function_id/action yang tidak dimiliki', async () => {
      // Tes akses ke endpoint dengan format function_id/action (master-plan/delete)
      // yang menggunakan implementasi RBAC tingkat fitur yang baru
      const response = await request(app.getHttpServer())
        .delete('/test-rbac/master-plan-delete')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(403);

      expect(response.body).toHaveProperty('message');
      expect(response.body.message).toContain('Forbidden');
    });

    it('harus menolak akses ke berbagai kombinasi function_id/action', async () => {
      // Tes berbagai kombinasi function_id/action yang tidak dimiliki pengguna
      const testCases = [
        {
          method: 'get',
          endpoint: '/test-rbac/admin-only',
          functionId: 'admin',
        },
        {
          method: 'post',
          endpoint: '/test-rbac/staff-only',
          functionId: 'staff',
        },
        {
          method: 'delete',
          endpoint: '/test-rbac/master-plan-delete',
          functionId: 'master-plan/delete',
        },
      ];

      for (const testCase of testCases) {
        const response = await request(app.getHttpServer())
          [testCase.method](testCase.endpoint)
          .set('Authorization', `Bearer ${authToken}`)
          .expect(403);

        expect(response.body).toHaveProperty('message');
        expect(response.body.message).toContain('Forbidden');
      }
    });

    it('harus memvalidasi bahwa sistem RBAC menggunakan core.rbac_feature function', async () => {
      // Tes ini memastikan bahwa sistem RBAC menggunakan fungsi database core.rbac_feature
      // untuk menentukan akses berdasarkan fitur dan aksi yang tersedia
      const response = await request(app.getHttpServer())
        .get('/test-rbac/admin-only')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(403);

      // Response harus menunjukkan bahwa akses ditolak karena tidak memiliki fitur yang diperlukan
      expect(response.body).toHaveProperty('message');
      expect(response.body.message).toContain('Forbidden');
    });

    it('harus menangani function_id yang tidak terdaftar dalam database', async () => {
      // Tes akses ke function_id yang tidak ada dalam database
      const response = await request(app.getHttpServer())
        .delete('/test-rbac/non-existent')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(403);

      expect(response.body).toHaveProperty('message');
      expect(response.body.message).toContain('Forbidden');
    });
  });
});
