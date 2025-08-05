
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

describe('Auth E2E - NEGATIVE CASES', () => {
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
    // NEGATIVE CASES
    // =========================
    describe('🔴 NEGATIVE CASES - Error Scenarios', () => {
        it('harus mengembalikan 401 jika login dengan password salah', async () => {
            const wrongLogin = { ...testLoginData, password: 'WrongPassword!' };
            const response = await request(app.getHttpServer())
                .post('/auth/login')
                .send(wrongLogin);
            expect(response.status).toBe(HttpStatus.UNAUTHORIZED);
            expect(response.body.message).toMatch(/invalid|unauthorized|not valid/i);
        });

        it('harus mengembalikan 401 jika login dengan user yang tidak terdaftar', async () => {
            const nonExistLogin = { username: 'notfounduser@test.com', password: 'SomePassword123!' };
            const response = await request(app.getHttpServer())
                .post('/auth/login')
                .send(nonExistLogin);
            expect(response.status).toBe(HttpStatus.UNAUTHORIZED);
            expect(response.body.message).toMatch(/invalid|unauthorized|not valid/i);
        });
    });
});

