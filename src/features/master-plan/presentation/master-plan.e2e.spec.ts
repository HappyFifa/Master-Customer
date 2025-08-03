import * as request from 'supertest';
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { AppModule } from '../../../app.module';
// Mock Auth guard agar semua request authorized di e2e
import { ExecutionContext, Injectable, CanActivate } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { JwtAuthGuard } from '../../../core/guard/jwt-auth.guard';
import { RolesGuard } from '../../../core/guard/roles.guard';

@Injectable()
class MockAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    return true;
  }
}

@Injectable()
class MockJwtAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    return true;
  }
}

@Injectable()
class MockRolesGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    return true;
  }
}

describe('MasterPlanController (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideGuard(JwtAuthGuard)
      .useClass(MockJwtAuthGuard)
      .overrideGuard(RolesGuard)
      .useClass(MockRolesGuard)
      .overrideGuard(MockAuthGuard)
      .useClass(MockAuthGuard)
      .compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('/master-plan (GET)', () => {
    it('should return paginated data (default params)', async () => {
      const res = await request(app.getHttpServer())
        .get('/master-plan')
        .set('Authorization', 'Bearer test-token')
        .expect(200);
      expect(res.body).toHaveProperty('data');
    });
    it('should return paginated data (with params)', async () => {
      const res = await request(app.getHttpServer())
        .get('/master-plan?limit=2&page=1&sortBy=planCd&sortOrder=desc')
        .set('Authorization', 'Bearer test-token')
        .expect(200);
      expect(res.body).toHaveProperty('data');
    });
    it('should filter by search', async () => {
      const res = await request(app.getHttpServer())
        .get('/master-plan?search=trial')
        .set('Authorization', 'Bearer test-token')
        .expect(200);
      expect(res.body).toHaveProperty('data');
    });
    it('should filter by planNm', async () => {
      const res = await request(app.getHttpServer())
        .get('/master-plan?planNm=Basic')
        .set('Authorization', 'Bearer test-token')
        .expect(200);
      expect(res.body).toHaveProperty('data');
    });
    it('should filter by description', async () => {
      const res = await request(app.getHttpServer())
        .get('/master-plan?description=paket')
        .set('Authorization', 'Bearer test-token')
        .expect(200);
      expect(res.body).toHaveProperty('data');
    });
    it('should filter by price', async () => {
      const res = await request(app.getHttpServer())
        .get('/master-plan?price=100000')
        .set('Authorization', 'Bearer test-token')
        .expect(200);
      expect(res.body).toHaveProperty('data');
    });
    it('should filter by isTrial', async () => {
      const res = await request(app.getHttpServer())
        .get('/master-plan?isTrial=true')
        .set('Authorization', 'Bearer test-token')
        .expect(200);
      expect(res.body).toHaveProperty('data');
    });
    it('should filter by isActive', async () => {
      const res = await request(app.getHttpServer())
        .get('/master-plan?isActive=true')
        .set('Authorization', 'Bearer test-token')
        .expect(200);
      expect(res.body).toHaveProperty('data');
    });
    it('should filter by combination of filters', async () => {
      const res = await request(app.getHttpServer())
        .get('/master-plan?planNm=Basic&isActive=true&isTrial=false&price=100000')
        .set('Authorization', 'Bearer test-token')
        .expect(200);
      expect(res.body).toHaveProperty('data');
    });
  });

  describe('/master-plan/:id (GET)', () => {
    it('should return 200 for valid id', async () => {
      // Ganti id sesuai data yang ada di DB
      const res = await request(app.getHttpServer())
        .get('/master-plan/plan-trial')
        .set('Authorization', 'Bearer test-token')
        .expect(200);
      expect(res.body).toBeDefined();
    });
    it('should return 200 with empty data for not found', async () => {
      const res = await request(app.getHttpServer())
        .get('/master-plan/not-exist')
        .set('Authorization', 'Bearer test-token')
        .expect(200);
      expect(res.body).toBeDefined();
    });
  });

  describe('/master-plan (POST)', () => {
    it('should create new data (positive case)', async () => {
      const dto = {
        planCd: 'plan-e2e',
        planNm: 'E2E Plan',
        description: 'desc',
        userLimit: 1,
        storageLimit: 10,
        price: 100,
        isTrial: false,
        isActive: true,
        createdDt: new Date().toISOString(),
        createdBy: 'e2e',
      };
      const res = await request(app.getHttpServer())
        .post('/master-plan')
        .set('Authorization', 'Bearer test-token')
        .send(dto)
        .expect(201);
      expect(res.body).toHaveProperty('planCd', 'plan-e2e');
    });
    it('should return error for invalid data (negative case)', async () => {
      await request(app.getHttpServer())
        .post('/master-plan')
        .set('Authorization', 'Bearer test-token')
        .send({})
        .expect(400);
    });
  });

  describe('/master-plan/:id (PUT)', () => {
    it('should update data (positive case)', async () => {
      const dto = {
        planCd: 'plan-e2e',
        planNm: 'E2E Plan Updated',
        description: 'desc',
        userLimit: 2,
        storageLimit: 20,
        price: 200,
        isTrial: false,
        isActive: true,
        createdDt: new Date().toISOString(),
        createdBy: 'e2e',
      };
      const res = await request(app.getHttpServer())
        .put('/master-plan/plan-e2e')
        .set('Authorization', 'Bearer test-token')
        .send(dto)
        .expect(200);
      expect(res.body).toHaveProperty('planCd', 'plan-e2e');
    });
    it('should return error for not found (negative case)', async () => {
      const dto = {
        planCd: 'not-exist',
        planNm: 'Not Exist',
        description: 'desc',
        userLimit: 1,
        storageLimit: 10,
        price: 100,
        isTrial: false,
        isActive: true,
        createdDt: new Date().toISOString(),
        createdBy: 'e2e',
      };
      await request(app.getHttpServer())
        .put('/master-plan/not-exist')
        .set('Authorization', 'Bearer test-token')
        .send(dto)
        .expect(404);
    });
  });

  describe('/master-plan/:id (DELETE)', () => {
    it('should delete data (positive case)', async () => {
      await request(app.getHttpServer())
        .delete('/master-plan/plan-e2e')
        .set('Authorization', 'Bearer test-token')
        .expect(200);
    });
    it('should return error for not found (negative case)', async () => {
      await request(app.getHttpServer())
        .delete('/master-plan/not-exist')
        .set('Authorization', 'Bearer test-token')
        .expect(404);
    });
  });
});
