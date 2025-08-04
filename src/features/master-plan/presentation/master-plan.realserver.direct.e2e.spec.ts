import { TestingModule, Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import * as request from 'supertest';
import { AppModule } from '../../../app.module';
import axios from 'axios';

describe('MasterPlanController (realserver direct e2e)', () => {
  let app: INestApplication;
  let token: string;
  
  // Set Jest timeout for this test suite
  jest.setTimeout(30000);
  const unique = Date.now() + '-' + Math.floor(Math.random() * 10000);
  const adminEmail = `admin${unique}@test.com`;
  const companyEmail = `company${unique}@test.com`;
  const adminPassword = 'admin123';
  const registrationPayload = {
    company_nm: 'Test Company ' + unique,
    company_email: companyEmail,
    company_phone: '+1234567890',
    domain_url: `https://testcompany${unique}.com`,
    logo_url: `https://testcompany${unique}.com/logo.png`,
    admin_full_nm: 'Admin User',
    admin_email: adminEmail,
    admin_passwd_hash: adminPassword,
    admin_phone: '+0987654321',
    trial_days: 30
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
      providers: [],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    // Register user
    const regRes = await request(app.getHttpServer())
      .post('/auth/register')
      .send(registrationPayload);

    if (regRes.status !== 201 && regRes.status !== 200) {
      console.error('REGISTER ERROR', regRes.status, regRes.body);
    }
    expect([200, 201]).toContain(regRes.status);

    // Login user
    const loginRes = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ username: adminEmail, password: adminPassword });

    expect(loginRes.status).toBe(200);
    expect(loginRes.body).toHaveProperty('access_token');
    token = loginRes.body.access_token;
    expect(typeof token).toBe('string');

    console.log('Received Token:', token);
    const tokenParts = token.split('.');
    console.log('Token Parts:', tokenParts);

    // Print decoded JWT for debug
    try {
      const payload = JSON.parse(Buffer.from(tokenParts[1], 'base64').toString('utf8'));
      console.log('Decoded JWT Payload:', payload);
    } catch (error) {
      console.error('Error decoding JWT', error);
    }
  });

  afterAll(async () => {
    if (app) {
      try {
        // Close all database connections and services

        
        // Close the NestJS application
        await app.close();
      } catch (error) {
        console.error('Error during cleanup:', error);
      }
    }
  }, 30000);

  it('GET /master-plan should return 200 OK with valid token', async () => {
    console.log('Token used in test:', token);
    const res = await request(app.getHttpServer())
      .get('/master-plan')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('data');
  });

  it('GET /master-plan with filter planNm', async () => {
    const res = await request(app.getHttpServer())
      .get('/master-plan?planNm=Premium')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('data');
  });

  it('GET /master-plan with filter description', async () => {
    const res = await request(app.getHttpServer())
      .get('/master-plan?description=Advanced')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('data');
  });

  it('GET /master-plan with filter price', async () => {
    const res = await request(app.getHttpServer())
      .get('/master-plan?price=1000')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('data');
  });

  it('GET /master-plan with filter isTrial', async () => {
    const res = await request(app.getHttpServer())
      .get('/master-plan?isTrial=true')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('data');
  });

  it('GET /master-plan with filter isActive', async () => {
    const res = await request(app.getHttpServer())
      .get('/master-plan?isActive=true')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('data');
  });

  it('GET /master-plan with combination filters', async () => {
    const res = await request(app.getHttpServer())
      .get('/master-plan?planNm=Basic&price=100')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('data');
  });

  it('GET /master-plan with edge params (limit=0)', async () => {
    const res = await request(app.getHttpServer())
      .get('/master-plan?limit=0')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('data');
  });

  it('GET /master-plan with invalid param (negative case)', async () => {
    const res = await request(app.getHttpServer())
      .get('/master-plan?invalidParam=abc')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(400);
  });
});
