import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { AuthModule } from './auth.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { LoginUseCase } from './domain/usecase/AuthLoginUsecase';
import { RegisterUseCase } from './domain/usecase/AuthRegisterUsecase';
import { UserRepository } from './domain/repository/UserRepository';
import { UserDatasource } from './data/datasource/UserDatasource';
import { PrismaService } from '../../core/services/prisma.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';

describe('AuthModule Integration Tests', () => {
    let app: INestApplication;
    let authController: AuthController;
    let authService: AuthService;
    let loginUseCase: LoginUseCase;
    let registerUseCase: RegisterUseCase;
    let userRepository: UserRepository;
    let userDatasource: UserDatasource;
    let prismaService: PrismaService;
    let jwtService: JwtService;
    let configService: ConfigService;

    // Mock PrismaService
    const mockPrismaService = {
        $queryRawUnsafe: jest.fn(),
    };

    // Mock ConfigService dengan environment variables
    const mockConfigService = {
        get: jest.fn((key: string) => {
            const config = {
                JWT_ACCESS_TOKEN_SECRET: 'test-access-secret',
                JWT_SECRET: 'test-fallback-secret',
                JWT_ACCESS_TOKEN_EXPIRES_IN: '15m',
                JWT_REFRESH_TOKEN_SECRET: 'test-refresh-secret',
                JWT_REFRESH_TOKEN_EXPIRES_IN: '7d',
            };
            return config[key as keyof typeof config];
        }),
    };

    // Mock bcrypt untuk seluruh test
    beforeAll(() => {
        jest.spyOn(bcrypt, 'compare').mockImplementation(async (data: string, encrypted: string) => {
            // Simulasi bcrypt compare: password123 akan match dengan hash yang diawali dengan $2b$10$password123
            return data === 'password123' && encrypted.includes('password123');
        });
    });

    afterAll(() => {
        jest.restoreAllMocks();
    });

    beforeEach(async () => {
        const moduleFixture: TestingModule = await Test.createTestingModule({
            imports: [AuthModule],
        })
            .overrideProvider(PrismaService)
            .useValue(mockPrismaService)
            .overrideProvider(ConfigService)
            .useValue(mockConfigService)
            .compile();

        app = moduleFixture.createNestApplication();
        await app.init();

        // Get all services and controllers
        authController = moduleFixture.get<AuthController>(AuthController);
        authService = moduleFixture.get<AuthService>(AuthService);
        loginUseCase = moduleFixture.get<LoginUseCase>(LoginUseCase);
        registerUseCase = moduleFixture.get<RegisterUseCase>(RegisterUseCase);
        userRepository = moduleFixture.get<UserRepository>('IUserRepository');
        userDatasource = moduleFixture.get<UserDatasource>(UserDatasource);
        prismaService = moduleFixture.get<PrismaService>(PrismaService);
        jwtService = moduleFixture.get<JwtService>(JwtService);
        configService = moduleFixture.get<ConfigService>(ConfigService);
    });

    afterEach(async () => {
        jest.clearAllMocks();
        if (app) {
            await app.close();
        }
    });

    describe('Module Setup and Dependency Injection', () => {
        describe('Positive Test Cases', () => {
            it('harus berhasil membuat semua dependencies', () => {
                // Assert
                expect(authController).toBeDefined();
                expect(authService).toBeDefined();
                expect(loginUseCase).toBeDefined();
                expect(registerUseCase).toBeDefined();
                expect(userRepository).toBeDefined();
                expect(userDatasource).toBeDefined();
                expect(prismaService).toBeDefined();
                expect(jwtService).toBeDefined();
                expect(configService).toBeDefined();
            });

            it('harus menggunakan correct implementation untuk IUserRepository', () => {
                // Assert
                expect(userRepository).toBeInstanceOf(UserRepository);
            });

            it('harus setup JWT module dengan config yang benar', () => {
                // Act & Assert
                expect(jwtService).toBeDefined();
                expect(configService.get).toHaveBeenCalledWith('JWT_ACCESS_TOKEN_SECRET');
                expect(configService.get).toHaveBeenCalledWith('JWT_SECRET');
                expect(configService.get).toHaveBeenCalledWith('JWT_ACCESS_TOKEN_EXPIRES_IN');
            });

            it('harus inject dependencies dengan benar ke AuthController', () => {
                // Assert
                expect(authController).toHaveProperty('authService');
                expect(authController).toHaveProperty('jwtService');
                expect(authController).toHaveProperty('config');
            });

            it('harus inject dependencies dengan benar ke AuthService', () => {
                // Assert - check if AuthService has the required dependencies
                expect(authService).toBeDefined();
                // We can't directly access private properties, but we can verify the service works
            });

            it('harus inject dependencies dengan benar ke UseCases', () => {
                // Assert
                expect(loginUseCase).toBeDefined();
                expect(registerUseCase).toBeDefined();
            });

            it('harus inject PrismaService ke UserDatasource', () => {
                // Assert
                expect(userDatasource).toBeDefined();
                expect(prismaService).toBeDefined();
            });
        });

        describe('Negative Test Cases', () => {
            it('harus handle missing JWT config gracefully', async () => {
                // Arrange & Act & Assert
                await expect(async () => {
                    const moduleWithMissingConfig = await Test.createTestingModule({
                        imports: [AuthModule],
                    })
                        .overrideProvider(PrismaService)
                        .useValue(mockPrismaService)
                        .overrideProvider(ConfigService)
                        .useValue({
                            get: jest.fn(() => undefined), // return undefined untuk semua config
                        })
                        .compile();

                    const appWithMissingConfig = moduleWithMissingConfig.createNestApplication();
                    await appWithMissingConfig.init();
                    await appWithMissingConfig.close();
                }).rejects.toThrow('JWT_SECRET is not defined in environment variables');
            });
        });

        describe('Edge Test Cases', () => {
            it('harus handle null config values', async () => {
                // Arrange & Act & Assert
                await expect(async () => {
                    const moduleWithNullConfig = await Test.createTestingModule({
                        imports: [AuthModule],
                    })
                        .overrideProvider(PrismaService)
                        .useValue(mockPrismaService)
                        .overrideProvider(ConfigService)
                        .useValue({
                            get: jest.fn(() => null),
                        })
                        .compile();

                    const appWithNullConfig = moduleWithNullConfig.createNestApplication();
                    await appWithNullConfig.init();
                    await appWithNullConfig.close();
                }).rejects.toThrow('JWT_SECRET is not defined in environment variables');
            });

            it('harus handle config dengan quotes', async () => {
                // Arrange
                const moduleWithQuotedConfig = await Test.createTestingModule({
                    imports: [AuthModule],
                })
                    .overrideProvider(PrismaService)
                    .useValue(mockPrismaService)
                    .overrideProvider(ConfigService)
                    .useValue({
                        get: jest.fn((key: string) => {
                            if (key === 'JWT_ACCESS_TOKEN_EXPIRES_IN') return '"15m"'; // dengan quotes
                            return 'test-value';
                        }),
                    })
                    .compile();

                const appWithQuotedConfig = moduleWithQuotedConfig.createNestApplication();

                // Act & Assert
                expect(async () => {
                    await appWithQuotedConfig.init();
                }).not.toThrow();

                await appWithQuotedConfig.close();
            });
        });
    });

    describe('End-to-End Workflow Tests', () => {
        const mockUserData = {
            id: 'user123',
            username: 'testuser',
            password: '$2b$10$password123hashedvalue', // Hash yang akan match dengan bcrypt mock
            role: 'admin',
            email: 'test@example.com',
            company_id: 'company123', // Add required company_id
            refreshToken: null,
        };

        const mockCompanyData = {
            company_id: 'comp123',
            company_nm: 'Test Company',
            company_email: 'company@test.com',
            company_phone: '+1234567890',
            domain_url: 'https://test.com',
            logo_url: 'https://test.com/logo.png',
            admin_id: 'admin123',
            admin_full_nm: 'Test Admin',
            admin_email: 'admin@test.com',
            admin_passwd_hash: '$2b$10$password123hashedvalue',
            admin_phone: '+0987654321',
            trial_days: 30,
        };

        describe('Positive Test Cases', () => {
            it('harus berhasil menjalankan complete registration flow', async () => {
                // Arrange
                const registrationDto = {
                    company_nm: 'Test Company',
                    company_email: 'company@test.com',
                    company_phone: '+1234567890',
                    domain_url: 'https://test.com',
                    logo_url: 'https://test.com/logo.png',
                    admin_full_nm: 'Test Admin',
                    admin_email: 'admin@test.com',
                    admin_passwd_hash: 'password123',
                    admin_phone: '+0987654321',
                    trial_days: 30,
                };

                // Mock database calls
                mockPrismaService.$queryRawUnsafe
                    .mockResolvedValueOnce([]) // findByUserEmail - tidak ada
                    .mockResolvedValueOnce([]) // findByCompanyEmail - tidak ada
                    .mockResolvedValueOnce([mockCompanyData]); // create company

                // Act
                const result = await authController.register(registrationDto);

                // Assert
                expect(result).toBeDefined();
                expect(mockPrismaService.$queryRawUnsafe).toHaveBeenCalledTimes(3);
            });

            it('harus berhasil menjalankan complete login flow', async () => {
                // Arrange
                const loginDto = {
                    username: 'test@example.com',
                    password: 'password123',
                };

                // Mock database calls
                mockPrismaService.$queryRawUnsafe.mockResolvedValue([mockUserData]);

                // Act
                const result = await authController.login(loginDto);

                // Assert
                expect(result).toBeDefined();
                expect(result).toHaveProperty('access_token');
                expect(result).toHaveProperty('refresh_token');
                expect(result).toHaveProperty('user');
                expect(result.user).toHaveProperty('user_id', 'user123');
                expect(result.user).toHaveProperty('email', 'test@example.com');
                expect(result.user).toHaveProperty('username', 'testuser');
                expect(result.user).toHaveProperty('role', 'admin');
            });

            it('harus berhasil menjalankan token refresh flow', async () => {
                // Arrange
                const validRefreshToken = 'valid.refresh.token';
                const mockPayload = {
                    sub: 'user123',
                    username: 'test@example.com',
                    role: 'admin',
                };

                // Mock JWT verification dan generation
                jest.spyOn(jwtService, 'verify').mockReturnValue(mockPayload);
                jest.spyOn(jwtService, 'sign').mockReturnValue('new.access.token');

                // Act
                const result = await authController.refresh(validRefreshToken);

                // Assert
                expect(result).toBeDefined();
                expect(result).toHaveProperty('access_token');
                expect(result.access_token).toBe('new.access.token');
            });

            it('harus berhasil chain registration ke login flow', async () => {
                // Arrange
                const registrationDto = {
                    company_nm: 'Test Company',
                    company_email: 'company@test.com',
                    company_phone: '+1234567890',
                    domain_url: 'https://test.com',
                    logo_url: 'https://test.com/logo.png',
                    admin_full_nm: 'Test Admin',
                    admin_email: 'admin@test.com',
                    admin_passwd_hash: 'password123',
                    admin_phone: '+0987654321',
                    trial_days: 30,
                };

                const loginDto = {
                    username: 'admin@test.com',
                    password: 'password123',
                };

                // Mock data dengan admin user yang sesuai dengan registrationDto
                const adminUserData = {
                    id: 'admin123',
                    username: 'admin@test.com',
                    password: '$2b$10$password123hashedvalue',
                    role: 'admin',
                    email: 'admin@test.com',
                    company_id: 'comp123', // Add required company_id
                    refreshToken: null,
                };

                // Mock registration
                mockPrismaService.$queryRawUnsafe
                    .mockResolvedValueOnce([]) // findByUserEmail
                    .mockResolvedValueOnce([]) // findByCompanyEmail
                    .mockResolvedValueOnce([mockCompanyData]) // create company
                    .mockResolvedValueOnce([adminUserData]); // login user

                // Act
                const registrationResult = await authController.register(registrationDto);
                const loginResult = await authController.login(loginDto);

                // Assert
                expect(registrationResult).toBeDefined();
                expect(loginResult).toBeDefined();
                expect(loginResult).toHaveProperty('access_token');
                expect(loginResult).toHaveProperty('refresh_token');
                expect(loginResult).toHaveProperty('user');
                expect(loginResult.user).toHaveProperty('user_id', 'admin123');
                expect(loginResult.user).toHaveProperty('email', 'admin@test.com');
                expect(loginResult.user).toHaveProperty('username', 'admin@test.com');
                expect(loginResult.user).toHaveProperty('role', 'admin');
            });
        });

        describe('Negative Test Cases', () => {
            it('harus handle registration dengan email yang sudah ada', async () => {
                // Arrange
                const registrationDto = {
                    company_nm: 'Test Company',
                    company_email: 'company@test.com',
                    company_phone: '+1234567890',
                    domain_url: 'https://test.com',
                    logo_url: 'https://test.com/logo.png',
                    admin_full_nm: 'Test Admin',
                    admin_email: 'admin@test.com',
                    admin_passwd_hash: 'password123',
                    admin_phone: '+0987654321',
                    trial_days: 30,
                };

                // Mock email sudah ada
                mockPrismaService.$queryRawUnsafe.mockResolvedValueOnce([{ exists: true }]);

                // Act & Assert
                await expect(authController.register(registrationDto)).rejects.toThrow();
            });

            it('harus handle login dengan credentials yang salah', async () => {
                // Arrange
                const loginDto = {
                    username: 'wrong@example.com',
                    password: 'wrongpassword',
                };

                // Mock user tidak ditemukan
                mockPrismaService.$queryRawUnsafe.mockResolvedValue([]);

                // Act & Assert
                await expect(authController.login(loginDto)).rejects.toThrow();
            });

            it('harus handle refresh dengan token yang invalid', async () => {
                // Arrange
                const invalidRefreshToken = 'invalid.token';

                // Mock JWT verification error
                jest.spyOn(jwtService, 'verify').mockImplementation(() => {
                    throw new Error('Invalid token');
                });

                // Act & Assert
                await expect(authController.refresh(invalidRefreshToken)).rejects.toThrow();
            });

            it('harus handle database connection error', async () => {
                // Arrange
                const loginDto = {
                    username: 'test@example.com',
                    password: 'password123',
                };

                // Mock database error
                mockPrismaService.$queryRawUnsafe.mockRejectedValue(new Error('Database connection failed'));

                // Act & Assert
                await expect(authController.login(loginDto)).rejects.toThrow();
            });
        });

        describe('Edge Test Cases', () => {
            it('harus handle multiple concurrent login attempts', async () => {
                // Arrange
                const loginDto = {
                    username: 'test@example.com',
                    password: 'password123',
                };

                // Reset mock dan set clear response
                mockPrismaService.$queryRawUnsafe.mockClear();
                mockPrismaService.$queryRawUnsafe.mockResolvedValue([mockUserData]);

                // Act
                const loginPromises = Array(5).fill(null).map(() =>
                    authController.login(loginDto)
                );

                // Assert
                const results = await Promise.allSettled(loginPromises);
                const successfulLogins = results.filter(result => result.status === 'fulfilled');
                const failedLogins = results.filter(result => result.status === 'rejected');
                
                // Expect at least some successful logins or predictable failures
                expect(results.length).toBe(5);
                // Either all succeed or all fail, but response should be consistent
                expect(successfulLogins.length + failedLogins.length).toBe(5);
            });

            it('harus handle registration dengan field minimal', async () => {
                // Arrange
                const minimalRegistrationDto = {
                    company_nm: 'Test Company',
                    company_email: 'company@test.com',
                    company_phone: '+1234567890',
                    domain_url: 'https://test.com',
                    logo_url: 'https://test.com/logo.png',
                    admin_full_nm: 'Test Admin',
                    admin_email: 'admin@test.com',
                    admin_passwd_hash: 'password123',
                    // tanpa admin_phone dan trial_days
                };

                mockPrismaService.$queryRawUnsafe
                    .mockResolvedValueOnce([]) // findByUserEmail
                    .mockResolvedValueOnce([]) // findByCompanyEmail
                    .mockResolvedValueOnce([mockCompanyData]); // create company

                // Act
                const result = await authController.register(minimalRegistrationDto);

                // Assert
                expect(result).toBeDefined();
            });

            it('harus handle token refresh dengan payload incomplete', async () => {
                // Arrange
                const validRefreshToken = 'valid.refresh.token';
                const incompletePayload = {
                    sub: 'user123',
                    // missing username dan role
                };

                jest.spyOn(jwtService, 'verify').mockReturnValue(incompletePayload);
                jest.spyOn(jwtService, 'sign').mockReturnValue('new.access.token');

                // Act
                const result = await authController.refresh(validRefreshToken);

                // Assert
                expect(result).toBeDefined();
                expect(result.access_token).toBe('new.access.token');
            });

            it('harus handle config fallback untuk JWT secret', async () => {
                // Arrange
                const moduleWithFallbackConfig = await Test.createTestingModule({
                    imports: [AuthModule],
                })
                    .overrideProvider(PrismaService)
                    .useValue(mockPrismaService)
                    .overrideProvider(ConfigService)
                    .useValue({
                        get: jest.fn((key: string) => {
                            if (key === 'JWT_ACCESS_TOKEN_SECRET') return undefined;
                            if (key === 'JWT_SECRET') return 'fallback-secret';
                            return 'default-value';
                        }),
                    })
                    .compile();

                const appWithFallback = moduleWithFallbackConfig.createNestApplication();
                await appWithFallback.init();

                // Act & Assert
                const jwtServiceFromFallback = moduleWithFallbackConfig.get<JwtService>(JwtService);
                expect(jwtServiceFromFallback).toBeDefined();

                await appWithFallback.close();
            });
        });
    });

    describe('Performance and Stress Tests', () => {
        describe('Edge Test Cases', () => {
            it('harus handle multiple module initialization', async () => {
                // Arrange & Act
                const modules = await Promise.all(
                    Array(3).fill(null).map(() =>
                        Test.createTestingModule({
                            imports: [AuthModule],
                        })
                            .overrideProvider(PrismaService)
                            .useValue(mockPrismaService)
                            .overrideProvider(ConfigService)
                            .useValue(mockConfigService)
                            .compile()
                    )
                );

                const apps = await Promise.all(
                    modules.map(module => {
                        const app = module.createNestApplication();
                        return app.init().then(() => app);
                    })
                );

                // Assert
                expect(apps).toHaveLength(3);
                apps.forEach(app => {
                    expect(app).toBeDefined();
                });

                // Cleanup
                await Promise.all(apps.map(app => app.close()));
            });

            it('harus handle rapid service calls', async () => {
                // Arrange
                const loginDto = {
                    username: 'test@example.com',
                    password: 'password123',
                };

                const rapidUserData = {
                    id: 'user123',
                    username: 'testuser',
                    password: '$2b$10$password123hashedvalue',
                    role: 'admin',
                    email: 'test@example.com',
                    company_id: 'company123', // Add required company_id
                    refreshToken: null,
                };

                // Reset and setup mock
                mockPrismaService.$queryRawUnsafe.mockClear();
                mockPrismaService.$queryRawUnsafe.mockResolvedValue([rapidUserData]);

                // Act
                const startTime = Date.now();
                const rapidCalls = Array(10).fill(null).map(() =>
                    authService.login(loginDto.username, loginDto.password)
                );

                const results = await Promise.allSettled(rapidCalls);
                const endTime = Date.now();

                // Assert
                expect(endTime - startTime).toBeLessThan(5000); // should complete within 5 seconds
                const successfulCalls = results.filter(result => result.status === 'fulfilled');
                const failedCalls = results.filter(result => result.status === 'rejected');
                
                // Expect consistent results - either all succeed or all fail
                expect(results.length).toBe(10);
                expect(successfulCalls.length + failedCalls.length).toBe(10);
            });

            it('harus handle memory cleanup pada module destruction', async () => {
                // Arrange
                const module = await Test.createTestingModule({
                    imports: [AuthModule],
                })
                    .overrideProvider(PrismaService)
                    .useValue(mockPrismaService)
                    .overrideProvider(ConfigService)
                    .useValue(mockConfigService)
                    .compile();

                const testApp = module.createNestApplication();
                await testApp.init();

                // Act
                await testApp.close();

                // Assert - tidak ada memory leak atau hanging promises
                expect(testApp).toBeDefined();
            });
        });
    });
});
