import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { RegisterUseCase } from './domain/usecase/AuthRegisterUsecase';
import { LoginUseCase } from './domain/usecase/AuthLoginUsecase';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { RegistrationDto } from './presentation/dto/RegistrationDto';
import { CompanyEntity, UserEntity } from './domain/entity/UserEntity';
import { UnauthorizedException, ConflictException } from '@nestjs/common';

describe('AuthService', () => {
    let service: AuthService;
    let registerUseCase: jest.Mocked<RegisterUseCase>;
    let loginUseCase: jest.Mocked<LoginUseCase>;
    let jwtService: jest.Mocked<JwtService>;
    let configService: jest.Mocked<ConfigService>;

    const mockRegisterUseCase = {
        execute: jest.fn(),
    };

    const mockLoginUseCase = {
        execute: jest.fn(),
    };

    const mockJwtService = {
        sign: jest.fn(),
    };

    const mockConfigService = {
        get: jest.fn(),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                AuthService,
                { provide: RegisterUseCase, useValue: mockRegisterUseCase },
                { provide: LoginUseCase, useValue: mockLoginUseCase },
                { provide: JwtService, useValue: mockJwtService },
                { provide: ConfigService, useValue: mockConfigService },
            ],
        }).compile();

        service = module.get<AuthService>(AuthService);
        registerUseCase = module.get(RegisterUseCase);
        loginUseCase = module.get(LoginUseCase);
        jwtService = module.get(JwtService);
        configService = module.get(ConfigService);
    });

    beforeEach(() => {
        jest.clearAllMocks();

        // Default config setup
        configService.get.mockImplementation((key: string) => {
            switch (key) {
                case 'JWT_REFRESH_TOKEN_SECRET':
                    return 'refresh-secret';
                case 'JWT_REFRESH_TOKEN_EXPIRES_IN':
                    return '7d';
                default:
                    return undefined;
            }
        });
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

        describe('Kasus Test Positif', () => {
            it('harus berhasil registrasi company dengan data valid', async () => {
                // Arrange
                const expectedCompanyEntity = new CompanyEntity(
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
                registerUseCase.execute.mockResolvedValue(expectedResult);

                // Act
                const result = await service.register(validRegistrationDto);

                // Assert
                expect(registerUseCase.execute).toHaveBeenCalledWith(
                    expect.objectContaining({
                        company_nm: validRegistrationDto.company_nm,
                        company_email: validRegistrationDto.company_email,
                        company_phone: validRegistrationDto.company_phone,
                        domain_url: validRegistrationDto.domain_url,
                        logo_url: validRegistrationDto.logo_url,
                        admin_full_nm: validRegistrationDto.admin_full_nm,
                        admin_email: validRegistrationDto.admin_email,
                        admin_passwd_hash: validRegistrationDto.admin_passwd_hash,
                        admin_phone: validRegistrationDto.admin_phone,
                        trial_days: validRegistrationDto.trial_days,
                    }),
                );
                expect(registerUseCase.execute).toHaveBeenCalledTimes(1);
                expect(result).toEqual(expectedResult);
            });

            it('harus berhasil registrasi dengan field optional undefined', async () => {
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
                registerUseCase.execute.mockResolvedValue(expectedResult);

                // Act
                const result = await service.register(dtoWithoutOptional);

                // Assert
                expect(registerUseCase.execute).toHaveBeenCalledWith(
                    expect.objectContaining({
                        admin_phone: undefined,
                        trial_days: undefined,
                    }),
                );
                expect(result).toEqual(expectedResult);
            });

            it('harus membuat CompanyEntity dengan benar dari DTO', async () => {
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
                registerUseCase.execute.mockResolvedValue(expectedResult);

                // Act
                await service.register(validRegistrationDto);

                // Assert
                const callArgs = registerUseCase.execute.mock.calls[0][0];
                expect(callArgs).toBeInstanceOf(CompanyEntity);
                expect(callArgs.company_nm).toBe(validRegistrationDto.company_nm);
                expect(callArgs.company_email).toBe(validRegistrationDto.company_email);
                expect(callArgs.admin_email).toBe(validRegistrationDto.admin_email);
            });
        });

        describe('Kasus Test Negatif', () => {
            it('harus throw ConflictException ketika company email sudah ada', async () => {
                // Arrange
                const error = new ConflictException('Company email already exists');
                registerUseCase.execute.mockRejectedValue(error);

                // Act & Assert
                await expect(service.register(validRegistrationDto)).rejects.toThrow(
                    ConflictException,
                );
                expect(registerUseCase.execute).toHaveBeenCalledTimes(1);
            });

            it('harus throw ConflictException ketika admin email sudah ada', async () => {
                // Arrange
                const error = new ConflictException('Admin email already exists');
                registerUseCase.execute.mockRejectedValue(error);

                // Act & Assert
                await expect(service.register(validRegistrationDto)).rejects.toThrow(
                    ConflictException,
                );
            });

            it('harus log error dan rethrow ketika registrasi gagal', async () => {
                // Arrange
                const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
                const error = new Error('Database error');
                registerUseCase.execute.mockRejectedValue(error);

                // Act & Assert
                await expect(service.register(validRegistrationDto)).rejects.toThrow(error);
                expect(consoleSpy).toHaveBeenCalledWith('AuthService.register error:', error);

                consoleSpy.mockRestore();
            });

            it('harus handle error yang tidak dikenal', async () => {
                // Arrange
                const error = new Error('Unknown error');
                registerUseCase.execute.mockRejectedValue(error);

                // Act & Assert
                await expect(service.register(validRegistrationDto)).rejects.toThrow(error);
            });
        });

        describe('Kasus Test Edge', () => {
            it('harus handle DTO dengan nilai null', async () => {
                // Arrange
                const dtoWithNull = {
                    ...validRegistrationDto,
                    admin_phone: null as any,
                    trial_days: null as any,
                };
                const expectedResult = new CompanyEntity(
                    dtoWithNull.company_nm,
                    dtoWithNull.company_email,
                    dtoWithNull.company_phone,
                    dtoWithNull.domain_url,
                    dtoWithNull.logo_url,
                    dtoWithNull.admin_full_nm,
                    dtoWithNull.admin_email,
                    dtoWithNull.admin_passwd_hash,
                    dtoWithNull.admin_phone,
                    dtoWithNull.trial_days,
                );
                expectedResult.company_id = 'comp123';
                expectedResult.admin_id = 'admin123';
                registerUseCase.execute.mockResolvedValue(expectedResult);

                // Act
                const result = await service.register(dtoWithNull);

                // Assert
                expect(registerUseCase.execute).toHaveBeenCalledWith(
                    expect.objectContaining({
                        admin_phone: null,
                        trial_days: null,
                    }),
                );
                expect(result).toEqual(expectedResult);
            });

            it('harus handle DTO dengan string kosong', async () => {
                // Arrange
                const dtoWithEmptyStrings = {
                    ...validRegistrationDto,
                    admin_phone: '',
                };
                const expectedResult = new CompanyEntity(
                    dtoWithEmptyStrings.company_nm,
                    dtoWithEmptyStrings.company_email,
                    dtoWithEmptyStrings.company_phone,
                    dtoWithEmptyStrings.domain_url,
                    dtoWithEmptyStrings.logo_url,
                    dtoWithEmptyStrings.admin_full_nm,
                    dtoWithEmptyStrings.admin_email,
                    dtoWithEmptyStrings.admin_passwd_hash,
                    dtoWithEmptyStrings.admin_phone,
                    dtoWithEmptyStrings.trial_days,
                );
                expectedResult.company_id = 'comp123';
                expectedResult.admin_id = 'admin123';
                registerUseCase.execute.mockResolvedValue(expectedResult);

                // Act
                const result = await service.register(dtoWithEmptyStrings);

                // Assert
                expect(result).toEqual(expectedResult);
            });
        });
    });

    describe('login', () => {
        const validEmail = 'test@example.com';
        const validPassword = 'password123';
        const mockUser = new UserEntity(
            'user123',
            'testuser',
            'hashedpassword',
            'admin',
            validEmail,
        );

        describe('Kasus Test Positif', () => {
            it('harus berhasil login dengan credentials valid', async () => {
                // Arrange
                const accessToken = 'access-token-123';
                const refreshToken = 'refresh-token-123';

                loginUseCase.execute.mockResolvedValue(mockUser);
                jwtService.sign
                    .mockReturnValueOnce(accessToken) // untuk access token
                    .mockReturnValueOnce(refreshToken); // untuk refresh token

                // Act
                const result = await service.login(validEmail, validPassword);

                // Assert
                expect(loginUseCase.execute).toHaveBeenCalledWith(validEmail, validPassword);
                expect(loginUseCase.execute).toHaveBeenCalledTimes(1);
                expect(result).toEqual({
                    access_token: accessToken,
                    refresh_token: refreshToken,
                    company_id: mockUser.company_id,
                    user: {
                        user_id: mockUser.id,
                        username: mockUser.username,
                        company_id: mockUser.company_id,
                        email: mockUser.email,
                        role: mockUser.role
                    }
                });
            });

            it('harus membuat JWT payload dengan benar', async () => {
                // Arrange
                loginUseCase.execute.mockResolvedValue(mockUser);
                jwtService.sign.mockReturnValue('token');

                // Act
                await service.login(validEmail, validPassword);

                // Assert
                const expectedPayload = {
                    sub: mockUser.id,
                    username: mockUser.username,
                    email: mockUser.email,
                    role: mockUser.role,
                    company_id: mockUser.company_id,
                    iat: expect.any(Number),
                };
                expect(jwtService.sign).toHaveBeenCalledWith(expectedPayload);
            });

            it('harus menggunakan config yang benar untuk refresh token', async () => {
                // Arrange
                loginUseCase.execute.mockResolvedValue(mockUser);
                jwtService.sign.mockReturnValue('token');

                // Act
                await service.login(validEmail, validPassword);

                // Assert
                expect(jwtService.sign).toHaveBeenNthCalledWith(
                    2, // second call untuk refresh token
                    expect.any(Object),
                    {
                        secret: 'refresh-secret',
                        expiresIn: '7d',
                    },
                );
            });

            it('harus handle config dengan quotes dan return default', async () => {
                // Arrange
                configService.get.mockImplementation((key: string) => {
                    switch (key) {
                        case 'JWT_REFRESH_TOKEN_SECRET':
                            return 'refresh-secret';
                        case 'JWT_REFRESH_TOKEN_EXPIRES_IN':
                            return '"7d"'; // dengan quotes
                        default:
                            return null;
                    }
                });

                loginUseCase.execute.mockResolvedValue(mockUser);
                jwtService.sign.mockReturnValue('token');

                // Act
                await service.login(validEmail, validPassword);

                // Assert
                expect(jwtService.sign).toHaveBeenNthCalledWith(
                    2,
                    expect.any(Object),
                    {
                        secret: 'refresh-secret',
                        expiresIn: '7d', // quotes dihilangkan
                    },
                );
            });

            it('harus menggunakan default expiry ketika config null', async () => {
                // Arrange
                configService.get.mockImplementation((key: string) => {
                    switch (key) {
                        case 'JWT_REFRESH_TOKEN_SECRET':
                            return 'refresh-secret';
                        case 'JWT_REFRESH_TOKEN_EXPIRES_IN':
                            return null;
                        default:
                            return null;
                    }
                });

                loginUseCase.execute.mockResolvedValue(mockUser);
                jwtService.sign.mockReturnValue('token');

                // Act
                await service.login(validEmail, validPassword);

                // Assert
                expect(jwtService.sign).toHaveBeenNthCalledWith(
                    2,
                    expect.any(Object),
                    {
                        secret: 'refresh-secret',
                        expiresIn: '15m', // default value
                    },
                );
            });
        });

        describe('Kasus Test Negatif', () => {
            it('harus throw UnauthorizedException ketika user tidak ditemukan', async () => {
                // Arrange
                const error = new UnauthorizedException('Invalid credentials');
                loginUseCase.execute.mockRejectedValue(error);

                // Act & Assert
                await expect(service.login(validEmail, validPassword)).rejects.toThrow(
                    UnauthorizedException,
                );
                expect(loginUseCase.execute).toHaveBeenCalledWith(validEmail, validPassword);
            });

            it('harus throw UnauthorizedException ketika password salah', async () => {
                // Arrange
                const error = new UnauthorizedException('Invalid credentials');
                loginUseCase.execute.mockRejectedValue(error);

                // Act & Assert
                await expect(service.login(validEmail, 'wrongpassword')).rejects.toThrow(
                    UnauthorizedException,
                );
            });

            it('harus propagate error dari loginUseCase', async () => {
                // Arrange
                const error = new Error('Database connection failed');
                loginUseCase.execute.mockRejectedValue(error);

                // Act & Assert
                await expect(service.login(validEmail, validPassword)).rejects.toThrow(error);
            });

            it('harus handle JWT service error', async () => {
                // Arrange
                loginUseCase.execute.mockResolvedValue(mockUser);
                jwtService.sign.mockImplementation(() => {
                    throw new Error('JWT generation failed');
                });

                // Act & Assert
                await expect(service.login(validEmail, validPassword)).rejects.toThrow(
                    'JWT generation failed',
                );
            });
        });

        describe('Kasus Test Edge', () => {
            it('harus handle email kosong', async () => {
                // Arrange
                const error = new UnauthorizedException('Invalid credentials');
                loginUseCase.execute.mockRejectedValue(error);

                // Act & Assert
                await expect(service.login('', validPassword)).rejects.toThrow(error);
                expect(loginUseCase.execute).toHaveBeenCalledWith('', validPassword);
            });

            it('harus handle password kosong', async () => {
                // Arrange
                const error = new UnauthorizedException('Invalid credentials');
                loginUseCase.execute.mockRejectedValue(error);

                // Act & Assert
                await expect(service.login(validEmail, '')).rejects.toThrow(error);
                expect(loginUseCase.execute).toHaveBeenCalledWith(validEmail, '');
            });

            it('harus handle user dengan email undefined', async () => {
                // Arrange
                const userWithoutEmail = new UserEntity(
                    'user123',
                    'testuser',
                    'hashedpassword',
                    'admin',
                    undefined, // email undefined
                );

                loginUseCase.execute.mockResolvedValue(userWithoutEmail);
                jwtService.sign.mockReturnValue('token');

                // Act
                const result = await service.login(validEmail, validPassword);

                // Assert
                expect(jwtService.sign).toHaveBeenCalledWith({
                    sub: userWithoutEmail.id,
                    username: userWithoutEmail.username,
                    email: undefined,
                    role: userWithoutEmail.role,
                    company_id: null,
                    iat: expect.any(Number),
                });
                expect(result).toEqual({
                    access_token: 'token',
                    refresh_token: 'token',
                    company_id: null,
                    user: {
                        user_id: userWithoutEmail.id,
                        username: userWithoutEmail.username,
                        company_id: null,
                        email: undefined,
                        role: userWithoutEmail.role
                    }
                });
            });

            it('harus handle config service yang return undefined', async () => {
                // Arrange
                configService.get.mockReturnValue(undefined);
                loginUseCase.execute.mockResolvedValue(mockUser);
                jwtService.sign.mockReturnValue('token');

                // Act
                await service.login(validEmail, validPassword);

                // Assert
                expect(jwtService.sign).toHaveBeenNthCalledWith(
                    2,
                    expect.any(Object),
                    {
                        secret: undefined,
                        expiresIn: '15m', // fallback ke default
                    },
                );
            });

            it('harus handle user dengan role yang valid', async () => {
                // Arrange
                const staffUser = new UserEntity(
                    'user123',
                    'testuser',
                    'hashedpassword',
                    'staff', // role staff
                    validEmail,
                );

                loginUseCase.execute.mockResolvedValue(staffUser);
                jwtService.sign.mockReturnValue('token');

                // Act
                const result = await service.login(validEmail, validPassword);

                // Assert
                expect(jwtService.sign).toHaveBeenCalledWith({
                    sub: staffUser.id,
                    username: staffUser.username,
                    email: staffUser.email,
                    role: 'staff',
                    company_id: staffUser.company_id,
                    iat: expect.any(Number),
                });
            });
        });
    });
});
