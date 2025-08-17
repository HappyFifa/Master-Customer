import { generateRegisterData } from './generate-register-data';
import * as request from 'supertest';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AppModule } from '../../../app.module';

describe('Auth Register', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('/auth/register (POST) - successful registration', async () => {
    const data = generateRegisterData();
    console.log('Generated Data:', data);

    return request(app.getHttpServer())
      .post('/auth/register')
      .send(data)
      .expect(201)
      .then((response) => {
        console.log('Registration successful:', response.body);
        // Add more assertions here if needed, e.g., check response structure
      });
  });

  // You can add more test cases here, e.g., for failed registration (duplicate email, invalid data)
  it('/auth/register (POST) - failed registration (e.g., duplicate email)', async () => {
    const data = generateRegisterData();
    // First registration (should succeed)
    await request(app.getHttpServer())
      .post('/auth/register')
      .send(data)
      .expect(201);

    // Second registration with the same data (should fail)
    return request(app.getHttpServer())
      .post('/auth/register')
      .send(data)
      .expect(409) // Assuming 409 Conflict for duplicate entry
      .then((response) => {
        console.error('Registration failed as expected:', response.body);
        // Add more assertions here if needed, e.g., check error message
      });
  });

  afterAll(async () => {
    await app.close();
  });
});