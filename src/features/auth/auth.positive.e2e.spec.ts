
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

describe('Auth E2E - SKENARIO POSITIF', () => {
    let app: INestApplication;
    let jwtService: JwtService;
    let prismaService: PrismaService;
    let accessToken: string;

    const testCompanyData = {
        company_nm: 'E2E Test Company',
        company_email: 'e2e@test.com',
        company_phone: '+1234567890',
        domain_url: 'https://e2etest.com',
        logo_url: 'https://e2etest.com/logo.png',
        admin_full_nm: 'E2E Admin',
        admin_email: 'admin.e2e@test.com',
        admin_passwd_hash: 'TestPassword123!',
        admin_phone: '+0987654321',
        trial_days: 30,
    };

    const testLoginData = {
        username: 'admin.e2e@test.com',
        password: 'TestPassword123!',
    };

    function generateUniqueTestData(testPrefix: string) {
        const uuid = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
        const timestamp = Date.now();
        return {
            ...testCompanyData,
            company_email: `${testPrefix}-comp-${uuid}-${timestamp}@test.com`,
            admin_email: `${testPrefix}-admin-${uuid}-${timestamp}@test.com`,
        };
    }

    function createUserMockData(overrides: any = {}) {
        return {
            id: 'user-123',
            username: 'admin.e2e@test.com',
            password: '$2b$12$hashedpassword',
            role: 'admin',
            email: 'admin.e2e@test.com',
            company_id: 'company-123',
            refreshToken: null,
            ...overrides
        };
    }

    async function setupDefaultMocks() {
        const hashedPassword = await bcrypt.hash('TestPassword123!', 12);
        (prismaService.$queryRawUnsafe as jest.Mock).mockImplementation((query: string, ...params: any[]) => {
            if (query.includes('sp_find_by_user_email')) {
                const email = params[0];
                if (email && (email.includes('unique') || email.includes('special') || email.includes(Date.now().toString()) || email.includes('admin-'))) {
                    return Promise.resolve([{ count: 0 }]);
                }
                if (email === 'admin.e2e@test.com') {
                    return Promise.resolve([{ count: 1 }]);
                }
                return Promise.resolve([{ count: 0 }]);
            }
            if (query.includes('sp_find_by_company_email')) {
                const email = params[0];
                if (email && (email.includes('unique') || email.includes('special') || email.includes(Date.now().toString()) || email.includes('admin-'))) {
                    return Promise.resolve([]);
                }
                if (email === testCompanyData.company_email) {
                    return Promise.resolve([{ company_id: 'existing-company', company_email: email }]);
                }
                return Promise.resolve([]);
            }
            if (query.includes('sp_register_company')) {
                return Promise.resolve([{ company_id: 'company-123', user_id: 'admin-456', company_nm: 'Test Company', company_email: params[1] || 'test@company.com' }]);
            }
            if (query.includes('sp_login_user')) {
                return Promise.resolve([{ id: 'user-123', username: 'admin.e2e@test.com', password: hashedPassword, role: 'admin', email: 'admin.e2e@test.com', company_id: 'company-123', refreshToken: null }]);
            }
            return Promise.resolve([]);
        });
    }

    async function performLogin(): Promise<{ accessToken: string; refreshToken: string; user: any }> {
        const hashedPassword = await bcrypt.hash('TestPassword123!', 12);
        // Mock login: user login, backend generate refreshToken (ambil dari response)
        (prismaService.$queryRawUnsafe as jest.Mock)
            .mockResolvedValueOnce([
                createUserMockData({ password: hashedPassword })
            ]);
        const response = await request(app.getHttpServer())
            .post('/auth/login')
            .send(testLoginData)
            .expect(HttpStatus.OK);
        // Gunakan refreshToken hasil login backend (bukan generate manual)
        const refreshToken = response.body.refresh_token;
        // Patch: pastikan mock untuk refresh token juga mengembalikan user dengan refreshToken yang sama
        (prismaService.$queryRawUnsafe as jest.Mock)
            .mockResolvedValue([
                createUserMockData({ password: hashedPassword, refreshToken })
            ]);
        // Log untuk debug
        // eslint-disable-next-line no-console
        console.log('[TEST DEBUG] refreshToken dari login:', refreshToken);
        // eslint-disable-next-line no-console
        console.log('[TEST DEBUG] JWT_REFRESH_TOKEN_SECRET:', (app.get(ConfigService) as any).get('JWT_REFRESH_TOKEN_SECRET'));
        return {
            accessToken: response.body.access_token,
            refreshToken: refreshToken,
            user: response.body.user
        };
    }

    beforeAll(async () => {

        const moduleFixture: TestingModule = await Test.createTestingModule({
            imports: [
                require('@nestjs/config').ConfigModule.forRoot({ isGlobal: true }),
                require('@nestjs/jwt').JwtModule.register({
                    secret: 'superrefreshrahasia456',
                    signOptions: { expiresIn: '1d' },
                }),
                AuthModule
            ],
            providers: [
                {
                    provide: ConfigService,
                    useValue: {
                        get: jest.fn((key: string) => {
                            switch (key) {
                                case 'JWT_SECRET':
                                    return 'superrefreshrahasia456';
                                case 'JWT_EXPIRES_IN':
                                    return '1d';
                                case 'JWT_ACCESS_TOKEN_EXPIRES_IN':
                                    return '15m';
                                case 'JWT_REFRESH_TOKEN_EXPIRES_IN':
                                    return '7d';
                                case 'JWT_REFRESH_TOKEN_SECRET':
                                    return 'superrefreshrahasia456';
                                case 'REDIS_HOST':
                                    return 'localhost';
                                case 'REDIS_PORT':
                                    return '6379';
                                case 'REDIS_PASSWORD':
                                    return 'Satu2tiga!';
                                case 'MINIO_ENDPOINT':
                                    return 'localhost';
                                case 'MINIO_PORT':
                                    return '9001';
                                case 'MINIO_ACCESS_KEY':
                                    return 'minioadmin';
                                case 'MINIO_SECRET_KEY':
                                    return 'Satu2tiga!';
                                case 'MINIO_BUCKET':
                                    return 'erp-bucket';
                                case 'MINIO_USE_SSL':
                                    return 'false';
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
        app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
        app.useGlobalFilters(new HttpExceptionFilter());
        await app.init();
        jwtService = app.get<JwtService>(JwtService);
        prismaService = app.get<PrismaService>(PrismaService);
    });

    afterAll(async () => {
        await app.close();
    });

    beforeEach(() => {
        jest.clearAllMocks();
        (prismaService.$queryRawUnsafe as jest.Mock).mockReset();
        (prismaService.$queryRaw as jest.Mock).mockReset();
        (prismaService.$executeRaw as jest.Mock).mockReset();
    });

    // =========================
    // SKENARIO POSITIF
    // =========================
    describe('🟢 SKENARIO POSITIF - Skenario Berhasil', () => {
        describe('Endpoint Registrasi - POST /auth/register', () => {
            it('berhasil mendaftarkan perusahaan baru beserta admin', async () => {
                const uniqueTestData = generateUniqueTestData('pos-reg');
                await setupDefaultMocks();

                const response = await request(app.getHttpServer())
                    .post('/auth/register')
                    .send(uniqueTestData)
                    .expect(HttpStatus.CREATED);

                expect(response.body).toEqual(expect.objectContaining({
                    company_id: expect.any(String),
                    admin_id: expect.any(String),
                }));
                expect(response.headers['content-type']).toContain('application/json');
            });

            it('berhasil registrasi dengan field minimum saja', async () => {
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

                await setupDefaultMocks();

                const response = await request(app.getHttpServer())
                    .post('/auth/register')
                    .send(minimalData)
                    .expect(HttpStatus.CREATED);

                expect(response.body).toHaveProperty('company_id');
                expect(response.body).toHaveProperty('admin_id');
            });

            it('berhasil registrasi dengan seluruh field opsional', async () => {
                const completeData = {
                    ...generateUniqueTestData('pos-complete'),
                    admin_phone: '+9876543210',
                    trial_days: 45,
                };

                await setupDefaultMocks();

                const response = await request(app.getHttpServer())
                    .post('/auth/register')
                    .send(completeData)
                    .expect(HttpStatus.CREATED);

                expect(response.body).toHaveProperty('company_id');
                expect(response.body).toHaveProperty('admin_id');
            });
        });

        describe('Endpoint Login - POST /auth/login', () => {
            it('berhasil login dengan kredensial valid', async () => {
                const hashedPassword = await bcrypt.hash('TestPassword123!', 12);
                (prismaService.$queryRawUnsafe as jest.Mock)
                    .mockResolvedValueOnce([
                        createUserMockData({ password: hashedPassword })
                    ]);

                const response = await request(app.getHttpServer())
                    .post('/auth/login')
                    .send(testLoginData)
                    .expect(HttpStatus.OK);

                expect(response.body).toEqual({
                    access_token: expect.any(String),
                    refresh_token: expect.any(String),
                    company_id: expect.any(String),
                    user: expect.objectContaining({
                        user_id: expect.any(String),
                        username: expect.any(String),
                        role: expect.any(String),
                    }),
                });
                expect(response.headers['content-type']).toContain('application/json');
            });

            it('berhasil login dengan berbagai role user (admin, staff, viewer)', async () => {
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
                            company_id: 'company-123'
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

            it('mengembalikan JWT token dengan struktur yang benar', async () => {
                const loginResult = await performLogin();
                
                // Verify JWT token structure
                const decodedAccess = jwtService.decode(loginResult.accessToken) as any;
                expect(decodedAccess).toHaveProperty('sub');
                expect(decodedAccess).toHaveProperty('email');
                expect(decodedAccess).toHaveProperty('role');
                expect(decodedAccess).toHaveProperty('exp');
                expect(decodedAccess).toHaveProperty('iat');

                const decodedRefresh = jwtService.decode(loginResult.refreshToken) as any;
                expect(decodedRefresh).toHaveProperty('sub');
                expect(decodedRefresh).toHaveProperty('exp');
                expect(decodedRefresh).toHaveProperty('iat');
            });
        });

        describe('Endpoint Refresh Token - POST /auth/refresh', () => {
            it('berhasil refresh access token dengan refresh token yang valid', async () => {
                const loginResult = await performLogin();
                
                // Add delay to ensure different timestamp
                await new Promise(resolve => setTimeout(resolve, 1000));
                
                const response = await request(app.getHttpServer())
                    .post('/auth/refresh')
                    .send({ refresh_token: loginResult.refreshToken })
                    .expect(HttpStatus.OK);

                expect(response.body).toHaveProperty('access_token');
                expect(response.body.access_token).not.toBe(loginResult.accessToken);
                expect(typeof response.body.access_token).toBe('string');
            });

            it('mengembalikan access token baru dengan data user yang sama', async () => {
                const loginResult = await performLogin();
                
                // Add delay to ensure different timestamp
                await new Promise(resolve => setTimeout(resolve, 1000));
                
                const response = await request(app.getHttpServer())
                    .post('/auth/refresh')
                    .send({ refresh_token: loginResult.refreshToken })
                    .expect(HttpStatus.OK);

                const originalDecoded = jwtService.decode(loginResult.accessToken) as any;
                const newDecoded = jwtService.decode(response.body.access_token) as any;

                expect(newDecoded.sub).toBe(originalDecoded.sub);
                expect(newDecoded.username).toBe(originalDecoded.username);
                expect(newDecoded.role).toBe(originalDecoded.role);
            });
        });
    });
});

