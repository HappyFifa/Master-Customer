import * as request from 'supertest';
import { INestApplication } from '@nestjs/common';
import { JwtAuthGuard } from '../../../core/guard/jwt-auth.guard';
import { RolesGuard } from '../../../core/guard/roles.guard';
import { ExecutionContext, Injectable, CanActivate } from '@nestjs/common';
import { AppModule } from '../../../app.module';
import { Test, TestingModule } from '@nestjs/testing';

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

describe('MasterPlanController (realserver e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideGuard(JwtAuthGuard)
      .useClass(MockJwtAuthGuard)
      .overrideGuard(RolesGuard)
      .useClass(MockRolesGuard)
      .compile();
    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /master-plan with all params (positive case)', async () => {
    const res = await request(app.getHttpServer())
      .get('/master-plan?limit=2&page=1&search=[{"field":"description","type":"string","operator":"contains","value":"trial"}]&sortBy=planCd&sortOrder=asc&fields=planCd,planNm')
      .set('Authorization', 'Bearer test-token')
      .expect(200);
    expect(res.body).toHaveProperty('data');
  });
  it('GET /master-plan with filter planNm', async () => {
    const res = await request(app.getHttpServer())
      .get('/master-plan?planNm=Basic')
      .set('Authorization', 'Bearer test-token')
      .expect(200);
    expect(res.body).toHaveProperty('data');
  });
  it('GET /master-plan with filter description', async () => {
    const res = await request(app.getHttpServer())
      .get('/master-plan?description=paket')
      .set('Authorization', 'Bearer test-token')
      .expect(200);
    expect(res.body).toHaveProperty('data');
  });
  it('GET /master-plan with filter price', async () => {
    const res = await request(app.getHttpServer())
      .get('/master-plan?price=100000')
      .set('Authorization', 'Bearer test-token')
      .expect(200);
    expect(res.body).toHaveProperty('data');
  });
  it('GET /master-plan with filter isTrial', async () => {
    const res = await request(app.getHttpServer())
      .get('/master-plan?isTrial=true')
      .set('Authorization', 'Bearer test-token')
      .expect(200);
    expect(res.body).toHaveProperty('data');
  });
  it('GET /master-plan with filter isActive', async () => {
    const res = await request(app.getHttpServer())
      .get('/master-plan?isActive=true')
      .set('Authorization', 'Bearer test-token')
      .expect(200);
    expect(res.body).toHaveProperty('data');
  });
  it('GET /master-plan with combination filters', async () => {
    const res = await request(app.getHttpServer())
      .get('/master-plan?planNm=Basic&isActive=true&isTrial=false&price=100000')
      .set('Authorization', 'Bearer test-token')
      .expect(200);
    expect(res.body).toHaveProperty('data');
  });

  it('GET /master-plan with edge params (limit=0)', async () => {
    const res = await request(app.getHttpServer())
      .get('/master-plan?limit=0&page=1')
      .set('Authorization', 'Bearer test-token')
      .expect(200);
    expect(res.body).toHaveProperty('data');
  });

  it('GET /master-plan with invalid param (negative case)', async () => {
    await request(app.getHttpServer())
      .get('/master-plan?limit=abc')
      .set('Authorization', 'Bearer test-token')
      .expect(400);
  });

  it('POST /master-plan (positive case)', async () => {
    const dto = {
      planCd: 'plan-real',
      planNm: 'Real Plan',
      description: 'desc',
      userLimit: 1,
      storageLimit: 10,
      price: 100,
      isTrial: false,
      isActive: true,
      createdDt: new Date().toISOString(),
      createdBy: 'real',
    };
    await request(app.getHttpServer())
      .post('/master-plan')
      .set('Authorization', 'Bearer test-token')
      .send(dto)
      .expect(201);
  });

  it('POST /master-plan (negative case: missing required)', async () => {
    await request(app.getHttpServer())
      .post('/master-plan')
      .set('Authorization', 'Bearer test-token')
      .send({})
      .expect(400);
  });

  it('GET /master-plan/:id (positive case)', async () => {
    const res = await request(app.getHttpServer())
      .get('/master-plan/plan-real')
      .set('Authorization', 'Bearer test-token')
      .expect(200);
    expect(res.body).toBeDefined();
  });

  it('GET /master-plan/:id (negative case: not found)', async () => {
    await request(app.getHttpServer())
      .get('/master-plan/not-exist')
      .set('Authorization', 'Bearer test-token')
      .expect(200);
  });

  it('PUT /master-plan/:id (positive case)', async () => {
    const dto = {
      planCd: 'plan-real',
      planNm: 'Real Plan Updated',
      description: 'desc',
      userLimit: 2,
      storageLimit: 20,
      price: 200,
      isTrial: false,
      isActive: true,
      createdDt: new Date().toISOString(),
      createdBy: 'real',
    };
    await request(app.getHttpServer())
      .put('/master-plan/plan-real')
      .set('Authorization', 'Bearer test-token')
      .send(dto)
      .expect(200);
  });

  it('PUT /master-plan/:id (negative case: not found)', async () => {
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
      createdBy: 'real',
    };
    await request(app.getHttpServer())
      .put('/master-plan/not-exist')
      .set('Authorization', 'Bearer test-token')
      .send(dto)
      .expect(404);
  });

  it('DELETE /master-plan/:id (positive case)', async () => {
    await request(app.getHttpServer())
      .delete('/master-plan/plan-real')
      .set('Authorization', 'Bearer test-token')
      .expect(200);
  });

  it('DELETE /master-plan/:id (negative case: not found)', async () => {
    await request(app.getHttpServer())
      .delete('/master-plan/not-exist')
      .set('Authorization', 'Bearer test-token')
      .expect(404);
  });
});
