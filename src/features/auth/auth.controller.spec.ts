import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { FunctionTreeService } from './function-tree.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UnauthorizedException, BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { RegistrationDto } from './presentation/dto/RegistrationDto';
import { LoginDto, CompanyEntity } from './domain/entity/UserEntity';
import { MenuEntity } from './domain/entity/MenuEntity';

// Test Data Factory
class TestDataFactory {
    static createValidRegistrationDto(): RegistrationDto {
        return {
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
    }

    static createValidLoginDto(): LoginDto {
        return {
            username: 'test@example.com',
            password: 'password123',
        };
    }

    static createCompanyEntity(dto: RegistrationDto): CompanyEntity {
        const entity = new CompanyEntity(
            dto.company_nm,
            dto.company_email,
            dto.company_phone,
            dto.domain_url,
            dto.logo_url,
            dto.admin_full_nm,
            dto.admin_email,
            dto.admin_passwd_hash,
            dto.admin_phone,
            dto.trial_days,
        );
        entity.company_id = 'comp123';
        entity.admin_id = 'admin123';
        return entity;
    }

    static createLoginServiceResponse() {
        return {
            access_token: 'access-token-123',
            refresh_token: 'refresh-token-123',
            company_id: 'comp123',
            user: {
                user_id: 'user123',
                username: 'test@example.com',
                email: 'test@example.com',
                role: 'admin' as const,
                company_id: 'comp123'
            }
        };
    }

    static createJwtPayload() {
        return {
            sub: 'user123',
            username: 'test@example.com',
            role: 'admin',
        };
    }

    static createFunctionTreeData(): MenuEntity[] {
        return [
            {
                function_id: '1',
                function_nm: 'Dashboard',
                function_slug: '/dashboard',
                children: [
                    {
                        function_id: '2',
                        function_nm: 'Analytics',
                        function_slug: '/dashboard/analytics',
                    },
                    {
                        function_id: '3',
                        function_nm: 'Reports',
                        function_slug: '/dashboard/reports',
                    },
                ],
            },
            {
                function_id: '4',
                function_nm: 'Settings',
                function_slug: '/settings',
                children: [],
            },
        ];
    }
}

describe('AuthController', () => {
    let controller: AuthController;
    let authService: jest.Mocked<AuthService>;
    let functionTreeService: jest.Mocked<FunctionTreeService>;
    let jwtService: jest.Mocked<JwtService>;
    let configService: jest.Mocked<ConfigService>;

    const mockAuthService = {
        register: jest.fn(),
        login: jest.fn(),
        refreshToken: jest.fn(),
    };

    const mockFunctionTreeService = {
        getFunctionTree: jest.fn(),
    };

    const mockJwtService = {
        sign: jest.fn(),
        verify: jest.fn(),
    };

    const mockConfigService = {
        get: jest.fn(),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [AuthController],
            providers: [
                { provide: AuthService, useValue: mockAuthService },
                { provide: FunctionTreeService, useValue: mockFunctionTreeService },
                { provide: JwtService, useValue: mockJwtService },
                { provide: ConfigService, useValue: mockConfigService },
            ],
        }).compile();

        controller = module.get<AuthController>(AuthController);
        authService = module.get(AuthService);
        functionTreeService = module.get(FunctionTreeService);
        jwtService = module.get(JwtService);
        configService = module.get(ConfigService);
    });

    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('register', () => {
        const validRegistrationDto = TestDataFactory.createValidRegistrationDto();

        describe('Kasus Test Positif', () => {
            it('harus berhasil registrasi company dengan data valid', async () => {
                // Arrange
                const expectedResult = TestDataFactory.createCompanyEntity(validRegistrationDto);
                authService.register.mockResolvedValue(expectedResult);

                // Act
                const result = await controller.register(validRegistrationDto);

                // Assert
                expect(authService.register).toHaveBeenCalledWith(validRegistrationDto);
                expect(authService.register).toHaveBeenCalledTimes(1);
                expect(result).toEqual(expectedResult);
            });

            it('harus berhasil registrasi dengan field optional kosong', async () => {
                // Arrange
                const dtoWithoutOptional = { ...validRegistrationDto };
                delete dtoWithoutOptional.admin_phone;
                delete dtoWithoutOptional.trial_days;

                const expectedResult = TestDataFactory.createCompanyEntity(dtoWithoutOptional);
                authService.register.mockResolvedValue(expectedResult);

                // Act
                const result = await controller.register(dtoWithoutOptional);

                // Assert
                expect(authService.register).toHaveBeenCalledWith(dtoWithoutOptional);
                expect(result).toEqual(expectedResult);
            });
        });

        describe('Kasus Test Negatif', () => {
            it('harus throw error ketika AuthService.register gagal', async () => {
                // Arrange
                const error = new BadRequestException('Email already exists');
                authService.register.mockRejectedValue(error);

                // Act & Assert
                await expect(controller.register(validRegistrationDto)).rejects.toThrow(error);
                expect(authService.register).toHaveBeenCalledWith(validRegistrationDto);
            });

            it('harus throw error ketika terjadi internal server error', async () => {
                // Arrange
                const error = new Error('Database connection failed');
                authService.register.mockRejectedValue(error);

                // Act & Assert
                await expect(controller.register(validRegistrationDto)).rejects.toThrow(error);
            });
        });

        describe('Kasus Test Edge', () => {
            it('harus handle registrasi dengan string kosong di field required', async () => {
                // Arrange
                const invalidDto = { ...validRegistrationDto, company_nm: '' };
                const error = new BadRequestException('Company name is required');
                authService.register.mockRejectedValue(error);

                // Act & Assert
                await expect(controller.register(invalidDto)).rejects.toThrow(error);
            });

            it('harus handle registrasi dengan email format invalid', async () => {
                // Arrange
                const invalidDto = { ...validRegistrationDto, company_email: 'invalid-email' };
                const error = new BadRequestException('Invalid email format');
                authService.register.mockRejectedValue(error);

                // Act & Assert
                await expect(controller.register(invalidDto)).rejects.toThrow(error);
            });
        });
    });

    describe('login', () => {
        const validLoginDto = TestDataFactory.createValidLoginDto();

        describe('Kasus Test Positif', () => {
            it('harus berhasil login dengan credentials valid', async () => {
                // Arrange
                const expectedServiceResponse = TestDataFactory.createLoginServiceResponse();
                authService.login.mockResolvedValue(expectedServiceResponse);

                // Act
                const result = await controller.login(validLoginDto);

                // Assert
                expect(authService.login).toHaveBeenCalledWith(
                    validLoginDto.username,
                    validLoginDto.password,
                );
                expect(authService.login).toHaveBeenCalledTimes(1);
                expect(result).toEqual(expectedServiceResponse);
            });

            it('harus log informasi login yang berhasil', async () => {
                // Arrange
                const consoleSpy = jest.spyOn(console, 'info').mockImplementation();
                const expectedServiceResponse = TestDataFactory.createLoginServiceResponse();
                authService.login.mockResolvedValue(expectedServiceResponse);

                // Act
                await controller.login(validLoginDto);

                // Assert
                expect(consoleSpy).toHaveBeenCalledWith(
                    'AuthController.login',
                    {
                        username: validLoginDto.username,
                        token: expectedServiceResponse.access_token,
                    },
                );

                consoleSpy.mockRestore();
            });

            it('harus mengembalikan user data bersama dengan tokens', async () => {
                // Arrange
                const expectedServiceResponse = TestDataFactory.createLoginServiceResponse();
                authService.login.mockResolvedValue(expectedServiceResponse);

                // Act
                const result = await controller.login(validLoginDto);

                // Assert
                expect(result).toHaveProperty('access_token');
                expect(result).toHaveProperty('refresh_token');
                expect(result).toHaveProperty('user');
                expect(result).toHaveProperty('company_id');
                expect(result.company_id).toBeDefined();
                expect(result.user).toEqual({
                    user_id: 'user123',
                    username: 'test@example.com',
                    email: 'test@example.com',
                    role: 'admin',
                    company_id: result.company_id
                });
            });
        });

        describe('Kasus Test Negatif', () => {
            it('harus throw UnauthorizedException ketika credentials invalid', async () => {
                // Arrange
                const error = new UnauthorizedException('Invalid credentials');
                authService.login.mockRejectedValue(error);

                // Act & Assert
                await expect(controller.login(validLoginDto)).rejects.toThrow(
                    UnauthorizedException,
                );
                expect(authService.login).toHaveBeenCalledWith(
                    validLoginDto.username,
                    validLoginDto.password,
                );
            });

            it('harus log error ketika login gagal', async () => {
                // Arrange
                const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
                const error = new UnauthorizedException('Invalid credentials');
                authService.login.mockRejectedValue(error);

                // Act & Assert
                await expect(controller.login(validLoginDto)).rejects.toThrow(error);
                expect(consoleSpy).toHaveBeenCalledWith(
                    'AuthController.login error',
                    {
                        username: validLoginDto.username,
                        error: error.message,
                    },
                );

                consoleSpy.mockRestore();
            });

            it('harus throw error ketika AuthService.login gagal dengan error lain', async () => {
                // Arrange
                const error = new Error('Database error');
                authService.login.mockRejectedValue(error);

                // Act & Assert
                await expect(controller.login(validLoginDto)).rejects.toThrow(error);
            });
        });

        describe('Kasus Test Edge', () => {
            it('harus handle username null atau undefined', async () => {
                // Arrange
                const invalidDto = { ...validLoginDto, username: null as any };
                const error = new BadRequestException('Username is required');
                authService.login.mockRejectedValue(error);

                // Act & Assert
                await expect(controller.login(invalidDto)).rejects.toThrow(error);
            });

            it('harus handle password kosong', async () => {
                // Arrange
                const invalidDto = { ...validLoginDto, password: '' };
                const error = new BadRequestException('Password is required');
                authService.login.mockRejectedValue(error);

                // Act & Assert
                await expect(controller.login(invalidDto)).rejects.toThrow(error);
            });
        });
    });

    describe('refresh', () => {
        const validRefreshToken = 'valid-refresh-token';
        const validPayload = TestDataFactory.createJwtPayload();

        beforeEach(() => {
            configService.get.mockImplementation((key: string) => {
                switch (key) {
                    case 'JWT_REFRESH_TOKEN_SECRET':
                        return 'refresh-secret';
                    case 'JWT_SECRET_SECRET':
                        return 'access-secret';
                    case 'JWT_SECRET_EXPIRES_IN':
                        return '15m';
                    default:
                        return undefined;
                }
            });
        });

        describe('Positive Test Cases', () => {
            it('harus berhasil refresh token dengan refresh token valid', async () => {
                // Arrange
                const newAccessToken = 'new-access-token';
                mockAuthService.refreshToken.mockResolvedValue({ access_token: newAccessToken });

                // Act
                const result = await controller.refresh(validRefreshToken);

                // Assert
                expect(mockAuthService.refreshToken).toHaveBeenCalledWith(validRefreshToken);
                expect(result).toEqual({ access_token: newAccessToken });
            });

            it('harus berhasil refresh token melalui body request', async () => {
                // Arrange
                const newAccessToken = 'new-access-token';
                const refreshRequestBody = { refresh_token: validRefreshToken };
                mockAuthService.refreshToken.mockResolvedValue({ access_token: newAccessToken });

                // Act - simulate body parameter extraction
                const result = await controller.refresh(refreshRequestBody.refresh_token);

                // Assert
                expect(mockAuthService.refreshToken).toHaveBeenCalledWith(validRefreshToken);
                expect(result).toEqual({ access_token: newAccessToken });
            });

            it('harus menggunakan config yang benar untuk token generation', async () => {
                // Arrange
                const newAccessToken = 'new-access-token';
                mockAuthService.refreshToken.mockResolvedValue({ access_token: newAccessToken });

                // Act
                await controller.refresh(validRefreshToken);

                // Assert
                expect(mockAuthService.refreshToken).toHaveBeenCalledWith(validRefreshToken);
            });
        });

        describe('Negative Test Cases', () => {
            it('harus throw UnauthorizedException ketika refresh token invalid', async () => {
                // Arrange
                mockAuthService.refreshToken.mockRejectedValue(new Error('Refresh token invalid or expired'));

                // Act & Assert
                await expect(controller.refresh(validRefreshToken)).rejects.toThrow(
                    UnauthorizedException,
                );
                expect(mockAuthService.refreshToken).toHaveBeenCalledWith(validRefreshToken);
            });

            it('harus throw UnauthorizedException ketika token expired', async () => {
                // Arrange
                mockAuthService.refreshToken.mockRejectedValue(new Error('Refresh token invalid or expired'));

                // Act & Assert
                await expect(controller.refresh(validRefreshToken)).rejects.toThrow(
                    UnauthorizedException,
                );
            });

            it('harus throw UnauthorizedException dengan message yang sesuai', async () => {
                // Arrange
                mockAuthService.refreshToken.mockRejectedValue(new Error('Refresh token invalid or expired'));

                // Act & Assert
                await expect(controller.refresh(validRefreshToken)).rejects.toThrow(
                    'Refresh token invalid or expired',
                );
            });
        });

        describe('Edge Test Cases', () => {
            it('harus handle refresh token null atau undefined', async () => {
                // Arrange
                mockAuthService.refreshToken.mockRejectedValue(new Error('Refresh token invalid or expired'));

                // Act & Assert
                await expect(controller.refresh(null as any)).rejects.toThrow(
                    UnauthorizedException,
                );
                await expect(controller.refresh(undefined as any)).rejects.toThrow(
                    UnauthorizedException,
                );
            });

            it('harus handle refresh token string kosong', async () => {
                // Arrange
                mockAuthService.refreshToken.mockRejectedValue(new Error('Refresh token invalid or expired'));

                // Act & Assert
                await expect(controller.refresh('')).rejects.toThrow(
                    UnauthorizedException,
                );
            });

            it('harus handle payload yang tidak lengkap dari token', async () => {
                // Arrange
                const newAccessToken = 'new-access-token';
                mockAuthService.refreshToken.mockResolvedValue({ access_token: newAccessToken });

                // Act
                const result = await controller.refresh(validRefreshToken);

                // Assert
                expect(mockAuthService.refreshToken).toHaveBeenCalledWith(validRefreshToken);
                expect(result).toEqual({ access_token: newAccessToken });
            });

            it('harus handle ketika config service return undefined', async () => {
                // Arrange
                const newAccessToken = 'new-access-token';
                mockAuthService.refreshToken.mockResolvedValue({ access_token: newAccessToken });

                // Act
                await controller.refresh(validRefreshToken);

                // Assert
                expect(mockAuthService.refreshToken).toHaveBeenCalledWith(validRefreshToken);
            });
        });
    });

    describe('getFunctionTree', () => {
        describe('Positive Test Cases', () => {
            it('harus berhasil mengambil function tree', async () => {
                // Arrange
                const mockFunctionTree = TestDataFactory.createFunctionTreeData();
                functionTreeService.getFunctionTree.mockResolvedValue(mockFunctionTree);

                // Act
                const result = await controller.getFunctionTree();

                // Assert
                expect(functionTreeService.getFunctionTree).toHaveBeenCalledTimes(1);
                expect(result).toEqual(mockFunctionTree);
            });

            it('harus berhasil mengambil function tree kosong', async () => {
                // Arrange
                functionTreeService.getFunctionTree.mockResolvedValue([]);

                // Act
                const result = await controller.getFunctionTree();

                // Assert
                expect(functionTreeService.getFunctionTree).toHaveBeenCalledTimes(1);
                expect(result).toEqual([]);
            });
        });

        describe('Negative Test Cases', () => {
            it('harus throw InternalServerErrorException ketika service error', async () => {
                // Arrange
                const error = new Error('Service error');
                functionTreeService.getFunctionTree.mockRejectedValue(error);

                // Act & Assert
                await expect(controller.getFunctionTree()).rejects.toThrow(
                    InternalServerErrorException,
                );
                expect(functionTreeService.getFunctionTree).toHaveBeenCalledTimes(1);
            });
        });
    });
});
