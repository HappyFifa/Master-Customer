import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UnauthorizedException, BadRequestException } from '@nestjs/common';
import { RegistrationDto } from './presentation/dto/RegistrationDto';
import { LoginDto, CompanyEntity } from './domain/entity/UserEntity';

describe('AuthController', () => {
    let controller: AuthController;
    let authService: jest.Mocked<AuthService>;
    let jwtService: jest.Mocked<JwtService>;
    let configService: jest.Mocked<ConfigService>;

    const mockAuthService = {
        register: jest.fn(),
        login: jest.fn(),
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
                { provide: JwtService, useValue: mockJwtService },
                { provide: ConfigService, useValue: mockConfigService },
            ],
        }).compile();

        controller = module.get<AuthController>(AuthController);
        authService = module.get(AuthService);
        jwtService = module.get(JwtService);
        configService = module.get(ConfigService);
    });

    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('register', () => {
        const validRegistrationDto: RegistrationDto = {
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

        describe('Positive Test Cases', () => {
            it('harus berhasil registrasi company dengan data valid', async () => {
                // Arrange
                const expectedResult = new CompanyEntity(
                    validRegistrationDto.company_nm,
                    validRegistrationDto.company_email,
                    validRegistrationDto.company_phone,
                    validRegistrationDto.domain_url,
                    validRegistrationDto.logo_url,
                    validRegistrationDto.admin_full_nm,
                    validRegistrationDto.admin_email,
                    validRegistrationDto.admin_passwd_hash,
                    validRegistrationDto.admin_phone,
                    validRegistrationDto.trial_days,
                );
                expectedResult.company_id = 'comp123';
                expectedResult.admin_id = 'admin123';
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

                const expectedResult = new CompanyEntity(
                    dtoWithoutOptional.company_nm,
                    dtoWithoutOptional.company_email,
                    dtoWithoutOptional.company_phone,
                    dtoWithoutOptional.domain_url,
                    dtoWithoutOptional.logo_url,
                    dtoWithoutOptional.admin_full_nm,
                    dtoWithoutOptional.admin_email,
                    dtoWithoutOptional.admin_passwd_hash,
                    undefined,
                    undefined,
                );
                expectedResult.company_id = 'comp123';
                expectedResult.admin_id = 'admin123';
                authService.register.mockResolvedValue(expectedResult);

                // Act
                const result = await controller.register(dtoWithoutOptional);

                // Assert
                expect(authService.register).toHaveBeenCalledWith(dtoWithoutOptional);
                expect(result).toEqual(expectedResult);
            });
        });

        describe('Negative Test Cases', () => {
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

        describe('Edge Test Cases', () => {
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
        const validLoginDto: LoginDto = {
            username: 'test@example.com',
            password: 'password123',
        };

        describe('Positive Test Cases', () => {
            it('harus berhasil login dengan credentials valid', async () => {
                // Arrange
                const expectedTokens = {
                    access_token: 'access-token-123',
                    refresh_token: 'refresh-token-123',
                };
                authService.login.mockResolvedValue(expectedTokens);

                // Act
                const result = await controller.login(validLoginDto);

                // Assert
                expect(authService.login).toHaveBeenCalledWith(
                    validLoginDto.username,
                    validLoginDto.password,
                );
                expect(authService.login).toHaveBeenCalledTimes(1);
                expect(result).toEqual(expectedTokens);
            });

            it('harus log informasi login yang berhasil', async () => {
                // Arrange
                const consoleSpy = jest.spyOn(console, 'info').mockImplementation();
                const expectedTokens = {
                    access_token: 'access-token-123',
                    refresh_token: 'refresh-token-123',
                };
                authService.login.mockResolvedValue(expectedTokens);

                // Act
                await controller.login(validLoginDto);

                // Assert
                expect(consoleSpy).toHaveBeenCalledWith(
                    'AuthController.login',
                    {
                        username: validLoginDto.username,
                        token: expectedTokens.access_token,
                    },
                );

                consoleSpy.mockRestore();
            });
        });

        describe('Negative Test Cases', () => {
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

        describe('Edge Test Cases', () => {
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
        const validPayload = {
            sub: 'user123',
            username: 'test@example.com',
            role: 'admin',
        };

        beforeEach(() => {
            configService.get.mockImplementation((key: string) => {
                switch (key) {
                    case 'JWT_REFRESH_TOKEN_SECRET':
                        return 'refresh-secret';
                    case 'JWT_ACCESS_TOKEN_SECRET':
                        return 'access-secret';
                    case 'JWT_ACCESS_TOKEN_EXPIRES_IN':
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
                jwtService.verify.mockReturnValue(validPayload);
                jwtService.sign.mockReturnValue(newAccessToken);

                // Act
                const result = await controller.refresh(validRefreshToken);

                // Assert
                expect(jwtService.verify).toHaveBeenCalledWith(validRefreshToken, {
                    secret: 'refresh-secret',
                });
                expect(jwtService.sign).toHaveBeenCalledWith(
                    {
                        sub: validPayload.sub,
                        username: validPayload.username,
                        role: validPayload.role,
                    },
                    {
                        secret: 'access-secret',
                        expiresIn: '15m',
                    },
                );
                expect(result).toEqual({ access_token: newAccessToken });
            });

            it('harus menggunakan config yang benar untuk token generation', async () => {
                // Arrange
                jwtService.verify.mockReturnValue(validPayload);
                jwtService.sign.mockReturnValue('new-token');

                // Act
                await controller.refresh(validRefreshToken);

                // Assert
                expect(configService.get).toHaveBeenCalledWith('JWT_REFRESH_TOKEN_SECRET');
                expect(configService.get).toHaveBeenCalledWith('JWT_ACCESS_TOKEN_SECRET');
                expect(configService.get).toHaveBeenCalledWith('JWT_ACCESS_TOKEN_EXPIRES_IN');
            });
        });

        describe('Negative Test Cases', () => {
            it('harus throw UnauthorizedException ketika refresh token invalid', async () => {
                // Arrange
                jwtService.verify.mockImplementation(() => {
                    throw new Error('Invalid token');
                });

                // Act & Assert
                await expect(controller.refresh(validRefreshToken)).rejects.toThrow(
                    UnauthorizedException,
                );
                expect(jwtService.verify).toHaveBeenCalledWith(validRefreshToken, {
                    secret: 'refresh-secret',
                });
            });

            it('harus throw UnauthorizedException ketika token expired', async () => {
                // Arrange
                jwtService.verify.mockImplementation(() => {
                    throw new Error('Token expired');
                });

                // Act & Assert
                await expect(controller.refresh(validRefreshToken)).rejects.toThrow(
                    UnauthorizedException,
                );
            });

            it('harus throw UnauthorizedException dengan message yang sesuai', async () => {
                // Arrange
                jwtService.verify.mockImplementation(() => {
                    throw new Error('Malformed token');
                });

                // Act & Assert
                await expect(controller.refresh(validRefreshToken)).rejects.toThrow(
                    'Refresh token invalid or expired',
                );
            });
        });

        describe('Edge Test Cases', () => {
            it('harus handle refresh token null atau undefined', async () => {
                // Act & Assert
                await expect(controller.refresh(null as any)).rejects.toThrow(
                    UnauthorizedException,
                );
                await expect(controller.refresh(undefined as any)).rejects.toThrow(
                    UnauthorizedException,
                );
            });

            it('harus handle refresh token string kosong', async () => {
                // Act & Assert
                await expect(controller.refresh('')).rejects.toThrow(
                    UnauthorizedException,
                );
            });

            it('harus handle payload yang tidak lengkap dari token', async () => {
                // Arrange
                const incompletePayload = { sub: 'user123' }; // missing username and role
                jwtService.verify.mockReturnValue(incompletePayload);
                jwtService.sign.mockReturnValue('new-token');

                // Act
                const result = await controller.refresh(validRefreshToken);

                // Assert
                expect(jwtService.sign).toHaveBeenCalledWith(
                    {
                        sub: incompletePayload.sub,
                        username: undefined,
                        role: undefined,
                    },
                    expect.any(Object),
                );
                expect(result).toEqual({ access_token: 'new-token' });
            });

            it('harus handle ketika config service return undefined', async () => {
                // Arrange
                configService.get.mockReturnValue(undefined);
                jwtService.verify.mockReturnValue(validPayload);
                jwtService.sign.mockReturnValue('new-token');

                // Act
                await controller.refresh(validRefreshToken);

                // Assert
                expect(jwtService.verify).toHaveBeenCalledWith(validRefreshToken, {
                    secret: undefined,
                });
                expect(jwtService.sign).toHaveBeenCalledWith(
                    expect.any(Object),
                    {
                        secret: undefined,
                        expiresIn: undefined,
                    },
                );
            });
        });
    });
});
