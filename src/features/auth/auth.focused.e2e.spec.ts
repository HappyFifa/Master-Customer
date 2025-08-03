import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe, HttpStatus } from '@nestjs/common';
import * as request from 'supertest';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { HttpExceptionFilter } from '../../core/filters/http-exception.filter';
import { AuthModule } from './auth.module';
import { AuthService } from './auth.service';
import { PrismaService } from '../../core/services/prisma.service';
import { ConfigService } from '@nestjs/config';

describe('Auth E2E - Focused Test Suite', () => {
    let app: INestApplication;
    let authService: AuthService;
    let jwtService: JwtService;
    let prismaService: PrismaService;

    // Test data
    const testCompanyData = {
        company_nm: 'Focus Test Company',
        company_email: 'focus@test.com',
        company_phone: '+1234567890',
        domain_url: 'https://focustest.com',
        logo_url: 'https://focustest.com/logo.png',
        admin_full_nm: 'Focus Admin',
        admin_email: 'admin.focus@test.com',
        admin_passwd_hash: 'FocusPassword123!',
        admin_phone: '+0987654321',
        trial_days: 30,
    };

    const testLoginData = {
        username: 'admin.focus@test.com',
        password: 'FocusPassword123!',
    };

    beforeAll(async () => {
        const moduleFixture: TestingModule = await Test.createTestingModule({
            imports: [AuthModule],
            providers: [
                {
                    provide: ConfigService,
                    useValue: {
                        get: jest.fn((key: string) => {
                            switch (key) {
                                case 'JWT_SECRET':
                                    return 'test-secret-key';
                                case 'JWT_EXPIRES_IN':
                                    return '15m';
                                case 'JWT_REFRESH_SECRET':
                                case 'JWT_REFRESH_TOKEN_SECRET':
                                    return 'test-refresh-secret';
                                case 'JWT_REFRESH_EXPIRES_IN':
                                case 'JWT_REFRESH_TOKEN_EXPIRES_IN':
                                    return '7d';
                                case 'JWT_ACCESS_TOKEN_SECRET':
                                    return 'test-secret-key';
                                case 'JWT_ACCESS_TOKEN_EXPIRES_IN':
                                    return '15m';
                                default:
                                    return undefined;
                            }
                        }),
                    },
                },
            ],
        })
            .overrideProvider(PrismaService)
            .useValue({
                $queryRaw: jest.fn(),
                $queryRawUnsafe: jest.fn(),
                $executeRaw: jest.fn(),
                $transaction: jest.fn((callback) => callback(this)),
            })
            .compile();

        app = moduleFixture.createNestApplication();

        app.useGlobalPipes(new ValidationPipe({
            whitelist: true,
            forbidNonWhitelisted: true,
            transform: true,
        }));

        app.useGlobalFilters(new HttpExceptionFilter());

        await app.init();

        authService = app.get<AuthService>(AuthService);
        jwtService = app.get<JwtService>(JwtService);
        prismaService = app.get<PrismaService>(PrismaService);
    });

    afterAll(async () => {
        await app.close();
    });

    beforeEach(() => {
        jest.clearAllMocks();
    });

    // Helper function to generate unique test data
    function generateUniqueTestData(prefix: string) {
        const uuid = Math.random().toString(36).substring(2, 15);
        const timestamp = Date.now();
        return {
            ...testCompanyData,
            company_email: `${prefix}-comp-${uuid}-${timestamp}@test.com`,
            admin_email: `${prefix}-admin-${uuid}-${timestamp}@test.com`,
        };
    }

    // Helper function to setup successful registration mocks
    async function setupSuccessfulRegistrationMocks() {
        (prismaService.$queryRawUnsafe as jest.Mock)
            .mockResolvedValueOnce([{ count: 0 }]) // No existing user
            .mockResolvedValueOnce([]) // No existing company
            .mockResolvedValueOnce([{
                company_id: 'test-company-123',
                user_id: 'test-admin-456', // Stored procedure returns user_id, not admin_id
            }]);
    }

    // Helper function to setup successful login mocks
    async function setupSuccessfulLoginMocks() {
        const hashedPassword = await bcrypt.hash('FocusPassword123!', 12);
        (prismaService.$queryRawUnsafe as jest.Mock)
            .mockResolvedValueOnce([{
                id: 'user-123',
                username: 'admin.focus@test.com',
                password: hashedPassword,
                role: 'admin',
                email: 'admin.focus@test.com',
                refreshToken: null,
                company_id: 'company-123'
            }]);
    }

    describe('🟢 POSITIVE CASES - Success Scenarios', () => {
        describe('Registration Endpoint - POST /auth/register', () => {
            it('should successfully register a new company with admin user', async () => {
                const uniqueTestData = generateUniqueTestData('pos-reg');
                await setupSuccessfulRegistrationMocks();

                const response = await request(app.getHttpServer())
                    .post('/auth/register')
                    .send(uniqueTestData)
                    .expect(HttpStatus.CREATED);

                // Expect the actual response structure from the API
                expect(response.body).toHaveProperty('company_id');
                expect(response.body).toHaveProperty('admin_id');
                expect(response.body).toHaveProperty('company_nm');
                expect(response.body).toHaveProperty('admin_email');
                expect(response.headers['content-type']).toContain('application/json');
            });

            it('should register with minimum required fields only', async () => {
                const minimalData = {
                    company_nm: 'Minimal Company',
                    company_email: `minimal-${Date.now()}@test.com`,
                    company_phone: '+1234567890',
                    domain_url: 'https://minimal.com',
                    logo_url: 'https://minimal.com/logo.png',
                    admin_full_nm: 'Minimal Admin',
                    admin_email: `minimal-admin-${Date.now()}@test.com`,
                    admin_passwd_hash: 'MinimalPassword123!',
                };

                await setupSuccessfulRegistrationMocks();

                const response = await request(app.getHttpServer())
                    .post('/auth/register')
                    .send(minimalData)
                    .expect(HttpStatus.CREATED);

                expect(response.body).toHaveProperty('company_id');
                expect(response.body).toHaveProperty('admin_id');
            });
        });

        describe('Login Endpoint - POST /auth/login', () => {
            it('should successfully login with valid credentials', async () => {
                await setupSuccessfulLoginMocks();

                const response = await request(app.getHttpServer())
                    .post('/auth/login')
                    .send(testLoginData)
                    .expect(HttpStatus.OK);

                expect(response.body).toHaveProperty('access_token');
                expect(response.body).toHaveProperty('refresh_token');
                expect(response.body).toHaveProperty('user');
                expect(response.body.user).toHaveProperty('user_id');
                expect(response.body.user).toHaveProperty('username');
                expect(response.body.user).toHaveProperty('role');
                expect(response.headers['content-type']).toContain('application/json');
            });

            it('should return valid JWT tokens with correct structure', async () => {
                await setupSuccessfulLoginMocks();

                const response = await request(app.getHttpServer())
                    .post('/auth/login')
                    .send(testLoginData)
                    .expect(HttpStatus.OK);

                // Verify JWT token structure (note: using 'email' instead of 'username')
                const decodedAccess = jwtService.decode(response.body.access_token) as any;
                expect(decodedAccess).toHaveProperty('sub');
                expect(decodedAccess).toHaveProperty('email'); // Not 'username'
                expect(decodedAccess).toHaveProperty('role');
                expect(decodedAccess).toHaveProperty('exp');
                expect(decodedAccess).toHaveProperty('iat');

                const decodedRefresh = jwtService.decode(response.body.refresh_token) as any;
                expect(decodedRefresh).toHaveProperty('sub');
                expect(decodedRefresh).toHaveProperty('exp');
                expect(decodedRefresh).toHaveProperty('iat');
            });

            it('should login with different user roles', async () => {
                const roles = ['admin', 'staff', 'viewer'];
                
                for (const role of roles) {
                    const hashedPassword = await bcrypt.hash('TestPassword123!', 12);
                    (prismaService.$queryRawUnsafe as jest.Mock)
                        .mockResolvedValueOnce([{
                            id: `user-${role}`,
                            username: `${role}@test.com`,
                            password: hashedPassword,
                            role: role,
                            email: `${role}@test.com`,
                            refreshToken: null,
                            company_id: `company-${role}`
                        }]);

                    const response = await request(app.getHttpServer())
                        .post('/auth/login')
                        .send({
                            username: `${role}@test.com`,
                            password: 'TestPassword123!'
                        })
                        .expect(HttpStatus.OK);

                    expect(response.body.user.role).toBe(role);
                }
            });
        });

        describe('Token Refresh Endpoint - POST /auth/refresh', () => {
            it('should successfully refresh access token with valid refresh token', async () => {
                // First login to get refresh token
                await setupSuccessfulLoginMocks();
                const loginResponse = await request(app.getHttpServer())
                    .post('/auth/login')
                    .send(testLoginData)
                    .expect(HttpStatus.OK);

                const refreshToken = loginResponse.body.refresh_token;
                
                // Add delay to ensure different timestamp
                await new Promise(resolve => setTimeout(resolve, 1000));
                
                const response = await request(app.getHttpServer())
                    .post('/auth/refresh')
                    .send({ refresh_token: refreshToken })
                    .expect(HttpStatus.OK);

                expect(response.body).toHaveProperty('access_token');
                expect(response.body.access_token).not.toBe(loginResponse.body.access_token);
                expect(typeof response.body.access_token).toBe('string');
            });

            it('should return new access token with same user data', async () => {
                // First login to get refresh token
                await setupSuccessfulLoginMocks();
                const loginResponse = await request(app.getHttpServer())
                    .post('/auth/login')
                    .send(testLoginData)
                    .expect(HttpStatus.OK);

                const refreshToken = loginResponse.body.refresh_token;
                
                // Add delay to ensure different timestamp
                await new Promise(resolve => setTimeout(resolve, 1000));
                
                const response = await request(app.getHttpServer())
                    .post('/auth/refresh')
                    .send({ refresh_token: refreshToken })
                    .expect(HttpStatus.OK);

                const originalDecoded = jwtService.decode(loginResponse.body.access_token) as any;
                const newDecoded = jwtService.decode(response.body.access_token) as any;

                expect(newDecoded.sub).toBe(originalDecoded.sub);
                expect(newDecoded.email).toBe(originalDecoded.email);
                expect(newDecoded.role).toBe(originalDecoded.role);
            });
        });
    });

    describe('🔴 NEGATIVE CASES - Error Scenarios', () => {
        describe('Registration Endpoint - POST /auth/register', () => {
            it('should return 409 when admin email already exists', async () => {
                (prismaService.$queryRawUnsafe as jest.Mock)
                    .mockResolvedValueOnce([{ count: 1 }]); // User exists

                const response = await request(app.getHttpServer())
                    .post('/auth/register')
                    .send(testCompanyData)
                    .expect(HttpStatus.CONFLICT);

                expect(response.body.message).toContain('already exists');
                expect(response.body.statusCode).toBe(409);
            });

            it('should return 409 when company email already exists', async () => {
                (prismaService.$queryRawUnsafe as jest.Mock)
                    .mockResolvedValueOnce([{ count: 0 }]) // No user exists
                    .mockResolvedValueOnce([{ // Company exists
                        company_id: 'existing-company',
                        company_email: testCompanyData.company_email
                    }]);

                const response = await request(app.getHttpServer())
                    .post('/auth/register')
                    .send(testCompanyData)
                    .expect(HttpStatus.CONFLICT);

                expect(response.body.message).toContain('already exists');
                expect(response.body.statusCode).toBe(409);
            });

            it('should return 400 for missing required fields', async () => {
                const invalidData = {
                    company_nm: '', // Empty required field
                    company_email: 'invalid-email', // Invalid email format
                    // Missing other required fields
                };

                const response = await request(app.getHttpServer())
                    .post('/auth/register')
                    .send(invalidData)
                    .expect(HttpStatus.BAD_REQUEST);

                expect(response.body.statusCode).toBe(400);
                expect(Array.isArray(response.body.message)).toBe(true);
                expect(response.body.message.length).toBeGreaterThan(0);
            });

            it('should return 400 for invalid email formats', async () => {
                const invalidEmailData = {
                    ...testCompanyData,
                    company_email: 'invalid-email-format',
                    admin_email: 'another-invalid-email',
                };

                const response = await request(app.getHttpServer())
                    .post('/auth/register')
                    .send(invalidEmailData)
                    .expect(HttpStatus.BAD_REQUEST);

                expect(response.body.message).toEqual(
                    expect.arrayContaining([
                        expect.stringContaining('email'),
                    ])
                );
            });

            it('should return 500 for database connection errors', async () => {
                (prismaService.$queryRawUnsafe as jest.Mock)
                    .mockRejectedValueOnce(new Error('Database connection failed'));

                const response = await request(app.getHttpServer())
                    .post('/auth/register')
                    .send(generateUniqueTestData('db-error'))
                    .expect(HttpStatus.INTERNAL_SERVER_ERROR);

                expect(response.body.statusCode).toBe(500);
                // Check for actual error message from the API
                expect(response.body.message).toContain('Failed to check user email existence');
            });
        });

        describe('Login Endpoint - POST /auth/login', () => {
            it('should return 401 for non-existent user', async () => {
                (prismaService.$queryRawUnsafe as jest.Mock)
                    .mockResolvedValueOnce([]); // No user found

                const response = await request(app.getHttpServer())
                    .post('/auth/login')
                    .send({
                        username: 'nonexistent@test.com',
                        password: 'any-password'
                    })
                    .expect(HttpStatus.UNAUTHORIZED);

                expect(response.body.message).toContain('Invalid credentials');
            });

            it('should return 401 for incorrect password', async () => {
                const hashedPassword = await bcrypt.hash('correct-password', 12);
                (prismaService.$queryRawUnsafe as jest.Mock)
                    .mockResolvedValueOnce([{
                        id: 'user-123',
                        username: 'admin.focus@test.com',
                        password: hashedPassword,
                        role: 'admin',
                        email: 'admin.focus@test.com',
                        refreshToken: null,
                        company_id: 'company-123'
                    }]);

                const response = await request(app.getHttpServer())
                    .post('/auth/login')
                    .send({
                        username: 'admin.focus@test.com',
                        password: 'wrong-password'
                    })
                    .expect(HttpStatus.UNAUTHORIZED);

                expect(response.body.message).toContain('Invalid credentials');
            });

            it('should return 400 for missing credentials', async () => {
                const response = await request(app.getHttpServer())
                    .post('/auth/login')
                    .send({})
                    .expect(HttpStatus.BAD_REQUEST);

                expect(response.body.message).toEqual(
                    expect.arrayContaining([
                        expect.stringContaining('username'),
                        expect.stringContaining('password'),
                    ])
                );
            });

            it('should return 400 for empty credentials', async () => {
                const response = await request(app.getHttpServer())
                    .post('/auth/login')
                    .send({
                        username: '',
                        password: ''
                    })
                    .expect(HttpStatus.BAD_REQUEST);

                expect(response.body.statusCode).toBe(400);
                expect(Array.isArray(response.body.message)).toBe(true);
            });
        });

        describe('Token Refresh Endpoint - POST /auth/refresh', () => {
            it('should return 401 for invalid refresh token', async () => {
                const response = await request(app.getHttpServer())
                    .post('/auth/refresh')
                    .send({ refresh_token: 'invalid-token' })
                    .expect(HttpStatus.UNAUTHORIZED);

                expect(response.body.message).toContain('Refresh token invalid or expired');
            });

            it('should return 401 for expired refresh token', async () => {
                const expiredToken = jwtService.sign(
                    { sub: 'user-123', username: 'test@test.com' },
                    { secret: 'test-refresh-secret', expiresIn: '0s' }
                );

                // Wait a bit to ensure token is expired
                await new Promise(resolve => setTimeout(resolve, 100));

                const response = await request(app.getHttpServer())
                    .post('/auth/refresh')
                    .send({ refresh_token: expiredToken })
                    .expect(HttpStatus.UNAUTHORIZED);

                expect(response.body.message).toContain('Refresh token invalid or expired');
            });

            it('should return 401 for missing refresh token (API behavior)', async () => {
                // The API actually returns 401 for missing refresh token, not 400
                const response = await request(app.getHttpServer())
                    .post('/auth/refresh')
                    .send({})
                    .expect(HttpStatus.UNAUTHORIZED);

                expect(response.body.statusCode).toBe(401);
            });

            it('should return 401 for malformed refresh token', async () => {
                const response = await request(app.getHttpServer())
                    .post('/auth/refresh')
                    .send({ refresh_token: 'malformed.token.here' })
                    .expect(HttpStatus.UNAUTHORIZED);

                expect(response.body.message).toContain('Refresh token invalid or expired');
            });
        });
    });

    describe('⚠️ EDGE CASES - Boundary Conditions', () => {
        describe('Input Validation Edge Cases', () => {
            it('should handle special characters in input fields', async () => {
                const specialData = {
                    ...generateUniqueTestData('special'),
                    company_nm: 'Test & Company <script>alert("xss")</script>',
                    admin_full_nm: 'Admin O\'Brien & Associates',
                    company_phone: '+1-234-567-8900 ext. 123',
                };

                await setupSuccessfulRegistrationMocks();

                const response = await request(app.getHttpServer())
                    .post('/auth/register')
                    .send(specialData)
                    .expect(HttpStatus.CREATED);

                expect(response.body).toHaveProperty('company_id');
            });

            it('should handle Unicode characters in input fields', async () => {
                const unicodeData = {
                    ...generateUniqueTestData('unicode'),
                    company_nm: 'Société Française 中文公司 🏢',
                    admin_full_nm: 'José María González 山田太郎',
                };

                await setupSuccessfulRegistrationMocks();

                const response = await request(app.getHttpServer())
                    .post('/auth/register')
                    .send(unicodeData)
                    .expect(HttpStatus.CREATED);

                expect(response.body).toHaveProperty('company_id');
            });

            it('should handle null and undefined values gracefully', async () => {
                const nullData = {
                    ...generateUniqueTestData('null'),
                    admin_phone: null,
                    trial_days: undefined,
                };

                await setupSuccessfulRegistrationMocks();

                const response = await request(app.getHttpServer())
                    .post('/auth/register')
                    .send(nullData)
                    .expect(HttpStatus.CREATED);

                expect(response.body).toHaveProperty('company_id');
            });
        });

        describe('Authentication Edge Cases', () => {
            it('should handle concurrent login attempts', async () => {
                const hashedPassword = await bcrypt.hash('FocusPassword123!', 12);
                (prismaService.$queryRawUnsafe as jest.Mock)
                    .mockResolvedValue([{
                        id: 'user-123',
                        username: 'admin.focus@test.com',
                        password: hashedPassword,
                        role: 'admin',
                        email: 'admin.focus@test.com',
                        refreshToken: null,
                        company_id: 'company-123'
                    }]);

                const loginPromises = Array.from({ length: 5 }, () =>
                    request(app.getHttpServer())
                        .post('/auth/login')
                        .send(testLoginData)
                );

                const responses = await Promise.all(loginPromises);
                responses.forEach(response => {
                    expect(response.status).toBe(HttpStatus.OK);
                    expect(response.body).toHaveProperty('access_token');
                });
            });

            it('should handle very long passwords', async () => {
                const longPassword = 'a'.repeat(200);
                const hashedPassword = await bcrypt.hash(longPassword, 12);
                
                (prismaService.$queryRawUnsafe as jest.Mock)
                    .mockResolvedValueOnce([{
                        id: 'user-123',
                        username: 'admin.focus@test.com',
                        password: hashedPassword,
                        role: 'admin',
                        email: 'admin.focus@test.com',
                        refreshToken: null,
                        company_id: 'company-123'
                    }]);

                const response = await request(app.getHttpServer())
                    .post('/auth/login')
                    .send({
                        username: 'admin.focus@test.com',
                        password: longPassword
                    })
                    .expect(HttpStatus.OK);

                expect(response.body).toHaveProperty('access_token');
            });
        });

        describe('Security Edge Cases', () => {
            it('should not leak sensitive information in error responses', async () => {
                (prismaService.$queryRawUnsafe as jest.Mock)
                    .mockRejectedValueOnce(new Error('Database error: password=secret123'));

                const response = await request(app.getHttpServer())
                    .post('/auth/login')
                    .send(testLoginData)
                    .expect(HttpStatus.INTERNAL_SERVER_ERROR);

                expect(response.body.message).not.toContain('password=secret123');
                expect(response.body.message).not.toContain('secret123');
            });

            it('should handle SQL injection attempts', async () => {
                const sqlInjectionData = {
                    username: "admin'; DROP TABLE users; --",
                    password: "password' OR '1'='1"
                };

                (prismaService.$queryRawUnsafe as jest.Mock)
                    .mockResolvedValueOnce([]);

                const response = await request(app.getHttpServer())
                    .post('/auth/login')
                    .send(sqlInjectionData)
                    .expect(HttpStatus.UNAUTHORIZED);

                expect(response.body.message).toContain('Invalid credentials');
            });

            it('should handle XSS attempts in registration', async () => {
                const xssData = {
                    ...generateUniqueTestData('xss'),
                    company_nm: '<script>alert("xss")</script>',
                    admin_full_nm: '<img src=x onerror=alert("xss")>',
                };

                await setupSuccessfulRegistrationMocks();

                const response = await request(app.getHttpServer())
                    .post('/auth/register')
                    .send(xssData)
                    .expect(HttpStatus.CREATED);

                expect(response.body).toHaveProperty('company_id');
            });
        });
    });

    describe('📊 INTEGRATION TESTS - Full Flow Testing', () => {
        describe('Complete Registration to Login Flow', () => {
            it('should complete full registration and login flow', async () => {
                const uniqueTestData = generateUniqueTestData('full-flow');
                
                // Step 1: Register
                await setupSuccessfulRegistrationMocks();
                const registerResponse = await request(app.getHttpServer())
                    .post('/auth/register')
                    .send(uniqueTestData)
                    .expect(HttpStatus.CREATED);

                expect(registerResponse.body).toHaveProperty('company_id');
                expect(registerResponse.body).toHaveProperty('admin_id');

                // Step 2: Login with registered credentials
                const hashedPassword = await bcrypt.hash(uniqueTestData.admin_passwd_hash, 12);
                (prismaService.$queryRawUnsafe as jest.Mock)
                    .mockResolvedValueOnce([{
                        id: registerResponse.body.admin_id,
                        username: uniqueTestData.admin_email,
                        password: hashedPassword,
                        role: 'admin',
                        email: uniqueTestData.admin_email,
                        refreshToken: null,
                        company_id: registerResponse.body.company_id
                    }]);

                const loginResponse = await request(app.getHttpServer())
                    .post('/auth/login')
                    .send({
                        username: uniqueTestData.admin_email,
                        password: uniqueTestData.admin_passwd_hash
                    })
                    .expect(HttpStatus.OK);

                expect(loginResponse.body).toHaveProperty('access_token');
                expect(loginResponse.body).toHaveProperty('refresh_token');
                expect(loginResponse.body.user.username).toBe(uniqueTestData.admin_email);

                // Step 3: Use refresh token (with delay)
                await new Promise(resolve => setTimeout(resolve, 1000));
                const refreshResponse = await request(app.getHttpServer())
                    .post('/auth/refresh')
                    .send({ refresh_token: loginResponse.body.refresh_token })
                    .expect(HttpStatus.OK);

                expect(refreshResponse.body).toHaveProperty('access_token');
                expect(refreshResponse.body.access_token).not.toBe(loginResponse.body.access_token);
            });
        });

        describe('Token Lifecycle Management', () => {
            it('should handle complete token lifecycle', async () => {
                // Login to get tokens
                await setupSuccessfulLoginMocks();
                const loginResponse = await request(app.getHttpServer())
                    .post('/auth/login')
                    .send(testLoginData)
                    .expect(HttpStatus.OK);

                const originalAccess = loginResponse.body.access_token;
                const originalRefresh = loginResponse.body.refresh_token;

                // Refresh token (with delay)
                await new Promise(resolve => setTimeout(resolve, 1000));
                const refreshResponse = await request(app.getHttpServer())
                    .post('/auth/refresh')
                    .send({ refresh_token: originalRefresh })
                    .expect(HttpStatus.OK);

                const newAccess = refreshResponse.body.access_token;
                expect(newAccess).not.toBe(originalAccess);

                // Original and new tokens should have same user data
                const originalDecoded = jwtService.decode(originalAccess) as any;
                const newDecoded = jwtService.decode(newAccess) as any;
                
                expect(originalDecoded.sub).toBe(newDecoded.sub);
                expect(originalDecoded.email).toBe(newDecoded.email);
                expect(originalDecoded.role).toBe(newDecoded.role);
            });
        });
    });

    describe('🚀 PERFORMANCE TESTS - Load Testing', () => {
        describe('Response Time Testing', () => {
            it('should maintain acceptable response time for registration', async () => {
                const startTime = Date.now();
                await setupSuccessfulRegistrationMocks();

                const response = await request(app.getHttpServer())
                    .post('/auth/register')
                    .send(generateUniqueTestData('perf'))
                    .expect(HttpStatus.CREATED);

                const endTime = Date.now();
                const responseTime = endTime - startTime;

                expect(responseTime).toBeLessThan(3000); // Should complete within 3 seconds
                expect(response.body).toHaveProperty('company_id');
            });

            it('should maintain acceptable response time for login', async () => {
                const startTime = Date.now();
                await setupSuccessfulLoginMocks();

                const response = await request(app.getHttpServer())
                    .post('/auth/login')
                    .send(testLoginData)
                    .expect(HttpStatus.OK);

                const endTime = Date.now();
                const responseTime = endTime - startTime;

                expect(responseTime).toBeLessThan(2000); // Should complete within 2 seconds
                expect(response.body).toHaveProperty('access_token');
            });
        });

        describe('Load Testing', () => {
            it('should handle rapid successive registration requests', async () => {
                // Clear all mocks first
                jest.clearAllMocks();
                
                // Setup mock for all requests - each should be unique
                (prismaService.$queryRawUnsafe as jest.Mock)
                    .mockImplementation((query: string, ...params: any[]) => {
                        // Mock for checking admin email existence
                        if (query.includes('SELECT COUNT(*) as count FROM users WHERE email')) {
                            return Promise.resolve([{ count: 0 }]);
                        }
                        // Mock for checking company email existence
                        if (query.includes('SELECT company_id FROM companies WHERE company_email')) {
                            return Promise.resolve([]);
                        }
                        // Mock for stored procedure sp_register_company
                        if (query.includes('company.sp_register_company')) {
                            const companyId = `company-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
                            const userId = `user-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
                            return Promise.resolve([{
                                company_id: companyId,
                                user_id: userId
                            }]);
                        }
                        return Promise.resolve([]);
                    });

                const registerPromises = Array.from({ length: 5 }, (_, i) => {
                    return request(app.getHttpServer())
                        .post('/auth/register')
                        .send(generateUniqueTestData(`rapid-${i}`));
                });

                const responses = await Promise.all(registerPromises);
                responses.forEach(response => {
                    expect(response.status).toBe(HttpStatus.CREATED);
                    expect(response.body).toHaveProperty('company_id');
                });
            });
        });
    });
});
