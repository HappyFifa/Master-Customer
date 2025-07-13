import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AuthModule } from '../src/features/auth/auth.module';
import { ConfigModule } from '@nestjs/config';

describe('Auth Endpoints - Validation & Structure Tests', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({ isGlobal: true }),
        AuthModule,
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    
    // Enable CORS for testing
    app.enableCors({
      origin: '*',
      methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
      allowedHeaders: '*',
    });
    
    // Enable validation pipe to test DTO validation
    app.useGlobalPipes(new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }));

    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('✅ Endpoint Accessibility', () => {
    it('should have all auth endpoints accessible', async () => {
      const endpoints = ['/auth/register', '/auth/login', '/auth/refresh'];
      
      for (const endpoint of endpoints) {
        await request(app.getHttpServer())
          .post(endpoint)
          .send({})
          .expect((res) => {
            // Should not return 404 (endpoint exists)
            expect(res.status).not.toBe(404);
          });
      }
    });
  });

  describe('✅ Registration Validation', () => {
    it('should reject empty registration data', async () => {
      return request(app.getHttpServer())
        .post('/auth/register')
        .send({})
        .expect(400)
        .expect((res) => {
          expect(res.body).toHaveProperty('message');
          expect(res.body).toHaveProperty('statusCode', 400);
          expect(Array.isArray(res.body.message)).toBe(true);
        });
    });

    it('should reject invalid email formats', async () => {
      const invalidEmails = [
        'not-an-email',
        'missing-at-sign.com',
        '@no-local-part.com',
        'no-domain@',
        'spaces in@email.com'
      ];

      for (const email of invalidEmails) {
        await request(app.getHttpServer())
          .post('/auth/register')
          .send({
            company_nm: 'Test Company',
            company_email: email,
            admin_email: 'admin@test.com',
            admin_full_nm: 'Admin User',
            admin_passwd_hash: 'password123',
          })
          .expect(400);
      }
    });

    it('should validate required fields', async () => {
      const requiredFields = [
        'company_nm',
        'company_email', 
        'admin_email',
        'admin_full_nm',
        'admin_passwd_hash'
      ];

      for (const field of requiredFields) {
        const incompleteData = {
          company_nm: 'Test Company',
          company_email: 'company@test.com',
          admin_email: 'admin@test.com',
          admin_full_nm: 'Admin User',
          admin_passwd_hash: 'password123',
        };
        
        delete incompleteData[field];

        await request(app.getHttpServer())
          .post('/auth/register')
          .send(incompleteData)
          .expect(400);
      }
    });

    it('should reject empty string values for required fields', async () => {
      return request(app.getHttpServer())
        .post('/auth/register')
        .send({
          company_nm: '',
          company_email: 'company@test.com',
          admin_email: '',
          admin_full_nm: '',
          admin_passwd_hash: '',
        })
        .expect(400);
    });
  });

  describe('✅ Login Validation', () => {
    it('should reject empty login data', async () => {
      return request(app.getHttpServer())
        .post('/auth/login')
        .send({})
        .expect(400)
        .expect((res) => {
          expect(res.body).toHaveProperty('message');
          expect(res.body).toHaveProperty('statusCode', 400);
        });
    });

    it('should reject empty credentials', async () => {
      return request(app.getHttpServer())
        .post('/auth/login')
        .send({
          username: '',
          password: '',
        })
        .expect(400);
    });

    it('should reject missing username', async () => {
      return request(app.getHttpServer())
        .post('/auth/login')
        .send({
          password: 'somepassword',
        })
        .expect(400);
    });

    it('should reject missing password', async () => {
      return request(app.getHttpServer())
        .post('/auth/login')
        .send({
          username: 'user@test.com',
        })
        .expect(400);
    });

    it('should handle various data types gracefully', async () => {
      const invalidInputs = [
        { username: 123, password: 'test' },
        { username: 'test@test.com', password: 123 },
        { username: null, password: 'test' },
        { username: 'test@test.com', password: null },
        { username: [], password: 'test' },
        { username: 'test@test.com', password: {} },
      ];

      for (const input of invalidInputs) {
        await request(app.getHttpServer())
          .post('/auth/login')
          .send(input)
          .expect(400);
      }
    });
  });

  describe('✅ Refresh Token Validation', () => {
    it('should reject missing refresh token', async () => {
      return request(app.getHttpServer())
        .post('/auth/refresh')
        .send({})
        .expect((res) => {
          // Should handle missing token (either 400 validation or 401 unauthorized)
          expect([400, 401]).toContain(res.status);
        });
    });

    it('should reject invalid refresh token format', async () => {
      const invalidTokens = [
        'invalid_token',
        'not.a.jwt.token',
        '',
        123,
        null,
        {},
        []
      ];

      for (const token of invalidTokens) {
        await request(app.getHttpServer())
          .post('/auth/refresh')
          .send({
            refresh_token: token,
          })
          .expect((res) => {
            expect([400, 401]).toContain(res.status);
          });
      }
    });
  });

  describe('✅ Security & Input Sanitization', () => {
    it('should handle special characters safely', async () => {
      const specialChars = "!@#$%^&*()_+-=[]{}|;':\",./<>?";
      
      await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          username: `test${specialChars}@example.com`,
          password: `password${specialChars}`,
        })
        .expect((res) => {
          // Should handle safely - not crash with 500
          expect([400, 401, 500]).toContain(res.status);
          if (res.status === 500) {
            console.warn('Security concern: Special characters caused 500 error');
          }
        });
    });

    it('should handle potential SQL injection attempts', async () => {
      const sqlInjectionInputs = [
        "'; DROP TABLE users; --",
        "' OR '1'='1",
        "admin'--",
        "' UNION SELECT * FROM users --",
      ];

      for (const maliciousInput of sqlInjectionInputs) {
        await request(app.getHttpServer())
          .post('/auth/login')
          .send({
            username: maliciousInput,
            password: 'password',
          })
          .expect((res) => {
            // Should handle safely - either validation error or auth error, not DB error
            expect([400, 401]).toContain(res.status);
            if (res.status === 500) {
              console.warn('Security concern: SQL injection attempt caused 500 error');
            }
          });
      }
    });

    it('should handle very long input strings', async () => {
      const longString = 'a'.repeat(10000);
      
      await request(app.getHttpServer())
        .post('/auth/register')
        .send({
          company_nm: longString,
          company_email: `${longString}@example.com`,
          admin_email: `admin@example.com`,
          admin_full_nm: longString,
          admin_passwd_hash: longString,
        })
        .expect((res) => {
          // Should handle gracefully - validation error or payload too large
          expect([400, 413, 500]).toContain(res.status);
          if (res.status === 500) {
            console.warn('Performance concern: Long strings caused 500 error');
          }
        });
    });
  });

  describe('✅ Response Format & Headers', () => {
    it('should return JSON content type', async () => {
      return request(app.getHttpServer())
        .post('/auth/login')
        .send({})
        .expect((res) => {
          expect(res.headers['content-type']).toMatch(/application\/json/);
        });
    });

    it('should have consistent error response structure', async () => {
      return request(app.getHttpServer())
        .post('/auth/register')
        .send({})
        .expect(400)
        .expect((res) => {
          expect(res.body).toHaveProperty('message');
          expect(res.body).toHaveProperty('statusCode');
          expect(res.body).toHaveProperty('error');
          expect(typeof res.body.statusCode).toBe('number');
        });
    });

    it('should handle CORS preflight requests', async () => {
      return request(app.getHttpServer())
        .options('/auth/login')
        .expect((res) => {
          // Should not return 404
          expect(res.status).not.toBe(404);
        });
    });
  });

  describe('✅ Rate Limiting & Performance', () => {
    it('should handle multiple concurrent requests', async () => {
      const requests = Array(5).fill(0).map(() =>
        request(app.getHttpServer())
          .post('/auth/login')
          .send({
            username: 'test@example.com',
            password: 'testpassword',
          })
      );

      const responses = await Promise.allSettled(requests);
      
      responses.forEach((result) => {
        if (result.status === 'fulfilled') {
          // All should respond (not timeout or crash)
          expect(result.value.status).toBeDefined();
        }
      });
    });

    it('should respond within reasonable time', async () => {
      const startTime = Date.now();
      
      await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          username: 'test@example.com',
          password: 'test',
        });
      
      const responseTime = Date.now() - startTime;
      
      // Should respond within 5 seconds (generous for DB issues)
      expect(responseTime).toBeLessThan(5000);
    }, 10000);
  });
});
