
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe, HttpStatus } from '@nestjs/common';
import * as request from 'supertest';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { HttpExceptionFilter } from '../../core/filters/http-exception.filter';
import { AuthModule } from './auth.module';
import { PrismaService } from '../../core/services/prisma.service';
import { ConfigService } from '@nestjs/config';

describe('Auth E2E - EDGE CASES', () => {
    let app: INestApplication;
    let jwtService: JwtService;
    let prismaService: PrismaService;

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

    // Helper function to create user mock data with required company_id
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

    // Helper function to setup default successful mocks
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
                                case 'JWT_SECRET_SECRET':
                                    return 'test-secret-key';
                                case 'JWT_SECRET_EXPIRES_IN':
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
    // EDGE CASES
    // =========================
    describe('⚠️ EDGE CASES - Boundary Conditions', () => {
        it('harus gagal login jika username kosong', async () => {
            const response = await request(app.getHttpServer())
                .post('/auth/login')
                .send({ username: '', password: 'TestPassword123!' });
            expect(response.status).toBe(HttpStatus.BAD_REQUEST);
            expect(response.body.message).toBeDefined();
        });

        it('harus gagal login jika password kosong', async () => {
            const response = await request(app.getHttpServer())
                .post('/auth/login')
                .send({ username: 'admin.e2e@test.com', password: '' });
            expect(response.status).toBe(HttpStatus.BAD_REQUEST);
            expect(response.body.message).toBeDefined();
        });

        it('harus gagal login jika field tidak dikirim sama sekali', async () => {
            const response = await request(app.getHttpServer())
                .post('/auth/login')
                .send({});
            expect(response.status).toBe(HttpStatus.BAD_REQUEST);
            expect(response.body.message).toBeDefined();
        });
    });
});

