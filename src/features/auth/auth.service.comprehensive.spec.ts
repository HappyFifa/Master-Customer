import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UnauthorizedException, BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterUseCase } from './domain/usecase/AuthRegisterUsecase';
import { LoginUseCase } from './domain/usecase/AuthLoginUsecase';
import { RegistrationDto } from './presentation/dto/RegistrationDto';
import { CompanyEntity, UserEntity } from './domain/entity/UserEntity';

describe('AuthService - Comprehensive Unit Tests', () => {
  let service: AuthService;
  let registerUseCase: RegisterUseCase;
  let loginUseCase: LoginUseCase;
  let jwtService: JwtService;
  let configService: ConfigService;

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
        {
          provide: RegisterUseCase,
          useValue: mockRegisterUseCase,
        },
        {
          provide: LoginUseCase,
          useValue: mockLoginUseCase,
        },
        {
          provide: JwtService,
          useValue: mockJwtService,
        },
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    registerUseCase = module.get<RegisterUseCase>(RegisterUseCase);
    loginUseCase = module.get<LoginUseCase>(LoginUseCase);
    jwtService = module.get<JwtService>(JwtService);
    configService = module.get<ConfigService>(ConfigService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('register', () => {
    const validRegistrationDto: RegistrationDto = {
      company_nm: 'Test Company',
      company_email: 'test@company.com',
      company_phone: '+1234567890',
      domain_url: 'https://test.com',
      logo_url: 'https://test.com/logo.png',
      admin_full_nm: 'John Doe',
      admin_email: 'admin@test.com',
      admin_passwd_hash: 'hashedpassword123',
      admin_phone: '+0987654321',
      trial_days: 30,
    };

    describe('Positive Test Cases', () => {
      it('should register user successfully with valid data', async () => {
        const expectedResult = {
          company_id: 'company-123',
          admin_id: 'admin-123',
          message: 'Registration successful',
        };

        mockRegisterUseCase.execute.mockResolvedValue(expectedResult);

        const result = await service.register(validRegistrationDto);

        expect(registerUseCase.execute).toHaveBeenCalledWith(
          expect.any(CompanyEntity)
        );

        const calledEntity = mockRegisterUseCase.execute.mock.calls[0][0];
        expect(calledEntity.company_nm).toBe(validRegistrationDto.company_nm);
        expect(calledEntity.company_email).toBe(validRegistrationDto.company_email);
        expect(calledEntity.admin_email).toBe(validRegistrationDto.admin_email);
        expect(calledEntity.trial_days).toBe(validRegistrationDto.trial_days);

        expect(result).toEqual(expectedResult);
      });

      it('should register user with minimal required fields', async () => {
        const { trial_days, admin_phone, ...minimalDto } = validRegistrationDto;

        const expectedResult = {
          company_id: 'company-124',
          admin_id: 'admin-124',
          message: 'Registration successful',
        };

        mockRegisterUseCase.execute.mockResolvedValue(expectedResult);

        const result = await service.register(minimalDto as RegistrationDto);

        const calledEntity = mockRegisterUseCase.execute.mock.calls[0][0];
        expect(calledEntity.trial_days).toBeUndefined();
        expect(calledEntity.admin_phone).toBeUndefined();
        expect(result).toEqual(expectedResult);
      });

      it('should create CompanyEntity with correct properties mapping', async () => {
        const expectedResult = { message: 'Registration successful' };
        mockRegisterUseCase.execute.mockResolvedValue(expectedResult);

        await service.register(validRegistrationDto);

        const calledEntity = mockRegisterUseCase.execute.mock.calls[0][0];
        expect(calledEntity).toBeInstanceOf(CompanyEntity);
        expect(calledEntity.company_nm).toBe(validRegistrationDto.company_nm);
        expect(calledEntity.company_email).toBe(validRegistrationDto.company_email);
        expect(calledEntity.company_phone).toBe(validRegistrationDto.company_phone);
        expect(calledEntity.domain_url).toBe(validRegistrationDto.domain_url);
        expect(calledEntity.logo_url).toBe(validRegistrationDto.logo_url);
        expect(calledEntity.admin_full_nm).toBe(validRegistrationDto.admin_full_nm);
        expect(calledEntity.admin_email).toBe(validRegistrationDto.admin_email);
        expect(calledEntity.admin_passwd_hash).toBe(validRegistrationDto.admin_passwd_hash);
        expect(calledEntity.admin_phone).toBe(validRegistrationDto.admin_phone);
        expect(calledEntity.trial_days).toBe(validRegistrationDto.trial_days);
      });
    });

    describe('Negative Test Cases', () => {
      it('should throw error when registerUseCase fails with database error', async () => {
        const dbError = new Error('Database connection failed');
        mockRegisterUseCase.execute.mockRejectedValue(dbError);

        await expect(service.register(validRegistrationDto)).rejects.toThrow(dbError);
        expect(registerUseCase.execute).toHaveBeenCalledWith(expect.any(CompanyEntity));
      });

      it('should throw BadRequestException when email already exists', async () => {
        const duplicateEmailError = new BadRequestException('Email already exists');
        mockRegisterUseCase.execute.mockRejectedValue(duplicateEmailError);

        await expect(service.register(validRegistrationDto)).rejects.toThrow(BadRequestException);
      });

      it('should throw error when company creation fails', async () => {
        const companyError = new Error('Company creation failed');
        mockRegisterUseCase.execute.mockRejectedValue(companyError);

        await expect(service.register(validRegistrationDto)).rejects.toThrow(companyError);
      });

      it('should log error and rethrow when registration fails', async () => {
        const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
        const error = new Error('Registration failed');
        mockRegisterUseCase.execute.mockRejectedValue(error);

        await expect(service.register(validRegistrationDto)).rejects.toThrow(error);

        expect(consoleSpy).toHaveBeenCalledWith('AuthService.register error:', error);
        consoleSpy.mockRestore();
      });
    });

    describe('Edge Test Cases', () => {
      it('should handle registration with maximum field lengths', async () => {
        const maxLengthDto = {
          ...validRegistrationDto,
          company_nm: 'A'.repeat(255),
          admin_full_nm: 'B'.repeat(255),
        };

        const expectedResult = { message: 'Registration successful' };
        mockRegisterUseCase.execute.mockResolvedValue(expectedResult);

        const result = await service.register(maxLengthDto);

        const calledEntity = mockRegisterUseCase.execute.mock.calls[0][0];
        expect(calledEntity.company_nm).toBe(maxLengthDto.company_nm);
        expect(calledEntity.admin_full_nm).toBe(maxLengthDto.admin_full_nm);
        expect(result).toEqual(expectedResult);
      });

      it('should handle registration with special characters', async () => {
        const specialCharDto = {
          ...validRegistrationDto,
          company_nm: 'Test & Company Ltd. (2024)',
          admin_full_nm: 'José María O\'Connor',
        };

        const expectedResult = { message: 'Registration successful' };
        mockRegisterUseCase.execute.mockResolvedValue(expectedResult);

        const result = await service.register(specialCharDto);

        const calledEntity = mockRegisterUseCase.execute.mock.calls[0][0];
        expect(calledEntity.company_nm).toBe(specialCharDto.company_nm);
        expect(calledEntity.admin_full_nm).toBe(specialCharDto.admin_full_nm);
        expect(result).toEqual(expectedResult);
      });

      it('should handle registration with minimum trial_days', async () => {
        const minTrialDto = {
          ...validRegistrationDto,
          trial_days: 1,
        };

        const expectedResult = { message: 'Registration successful' };
        mockRegisterUseCase.execute.mockResolvedValue(expectedResult);

        await service.register(minTrialDto);

        const calledEntity = mockRegisterUseCase.execute.mock.calls[0][0];
        expect(calledEntity.trial_days).toBe(1);
      });

      it('should handle registration with maximum trial_days', async () => {
        const maxTrialDto = {
          ...validRegistrationDto,
          trial_days: 365,
        };

        const expectedResult = { message: 'Registration successful' };
        mockRegisterUseCase.execute.mockResolvedValue(expectedResult);

        await service.register(maxTrialDto);

        const calledEntity = mockRegisterUseCase.execute.mock.calls[0][0];
        expect(calledEntity.trial_days).toBe(365);
      });
    });
  });

  describe('login', () => {
    const validEmail = 'admin@test.com';
    const validPassword = 'password123';

    const mockUser: UserEntity = new UserEntity(
      'user-123',
      'admin@test.com',
      'hashedpassword',
      'admin',
      'admin@test.com'
    );

    beforeEach(() => {
      mockConfigService.get.mockImplementation((key: string) => {
        switch (key) {
          case 'JWT_REFRESH_TOKEN_SECRET':
            return 'refresh-token-secret';
          case 'JWT_REFRESH_TOKEN_EXPIRES_IN':
            return '7d';
          default:
            return undefined;
        }
      });
    });

    describe('Positive Test Cases', () => {
      it('should login user successfully with valid credentials', async () => {
        const accessToken = 'access-token-123';
        const refreshToken = 'refresh-token-123';

        mockLoginUseCase.execute.mockResolvedValue(mockUser);
        mockJwtService.sign
          .mockReturnValueOnce(accessToken)  // First call for access token
          .mockReturnValueOnce(refreshToken); // Second call for refresh token

        const result = await service.login(validEmail, validPassword);

        expect(loginUseCase.execute).toHaveBeenCalledWith(validEmail, validPassword);
        
        // Check access token generation
        expect(jwtService.sign).toHaveBeenNthCalledWith(1, {
          sub: mockUser.id,
          email: mockUser.email,
          role: mockUser.role,
        });

        // Check refresh token generation
        expect(jwtService.sign).toHaveBeenNthCalledWith(2, {
          sub: mockUser.id,
          email: mockUser.email,
          role: mockUser.role,
        }, {
          secret: 'refresh-token-secret',
          expiresIn: '7d',
        });

        expect(result).toEqual({
          access_token: accessToken,
          refresh_token: refreshToken,
        });
      });

      it('should handle different user roles correctly', async () => {
        const staffUser = new UserEntity(
          'user-124',
          'staff@test.com',
          'hashedpassword',
          'staff',
          'staff@test.com'
        );

        const accessToken = 'access-token-124';
        const refreshToken = 'refresh-token-124';

        mockLoginUseCase.execute.mockResolvedValue(staffUser);
        mockJwtService.sign
          .mockReturnValueOnce(accessToken)
          .mockReturnValueOnce(refreshToken);

        const result = await service.login('staff@test.com', validPassword);

        expect(jwtService.sign).toHaveBeenNthCalledWith(1, {
          sub: staffUser.id,
          email: staffUser.email,
          role: 'staff',
        });

        expect(result.access_token).toBe(accessToken);
        expect(result.refresh_token).toBe(refreshToken);
      });

      it('should handle refresh token expiry configuration with quotes', async () => {
        mockConfigService.get.mockImplementation((key: string) => {
          switch (key) {
            case 'JWT_REFRESH_TOKEN_SECRET':
              return 'refresh-token-secret';
            case 'JWT_REFRESH_TOKEN_EXPIRES_IN':
              return '"30d"'; // With quotes
            default:
              return undefined;
          }
        });

        mockLoginUseCase.execute.mockResolvedValue(mockUser);
        mockJwtService.sign.mockReturnValue('token');

        await service.login(validEmail, validPassword);

        expect(jwtService.sign).toHaveBeenNthCalledWith(2, expect.any(Object), {
          secret: 'refresh-token-secret',
          expiresIn: '30d', // Quotes should be stripped
        });
      });

      it('should use default expiry when config is not available', async () => {
        mockConfigService.get.mockImplementation((key: string) => {
          switch (key) {
            case 'JWT_REFRESH_TOKEN_SECRET':
              return 'refresh-token-secret';
            case 'JWT_REFRESH_TOKEN_EXPIRES_IN':
              return null; // Not available
            default:
              return undefined;
          }
        });

        mockLoginUseCase.execute.mockResolvedValue(mockUser);
        mockJwtService.sign.mockReturnValue('token');

        await service.login(validEmail, validPassword);

        expect(jwtService.sign).toHaveBeenNthCalledWith(2, expect.any(Object), {
          secret: 'refresh-token-secret',
          expiresIn: '15m', // Default fallback
        });
      });
    });

    describe('Negative Test Cases', () => {
      it('should throw UnauthorizedException when user not found', async () => {
        const notFoundError = new UnauthorizedException('User not found');
        mockLoginUseCase.execute.mockRejectedValue(notFoundError);

        await expect(service.login(validEmail, validPassword)).rejects.toThrow(UnauthorizedException);
        expect(loginUseCase.execute).toHaveBeenCalledWith(validEmail, validPassword);
      });

      it('should throw UnauthorizedException when password is incorrect', async () => {
        const invalidCredentialsError = new UnauthorizedException('Invalid credentials');
        mockLoginUseCase.execute.mockRejectedValue(invalidCredentialsError);

        await expect(service.login(validEmail, 'wrongpassword')).rejects.toThrow(UnauthorizedException);
      });

      it('should throw error when JWT signing fails', async () => {
        mockLoginUseCase.execute.mockResolvedValue(mockUser);
        mockJwtService.sign.mockImplementation(() => {
          throw new Error('JWT signing failed');
        });

        await expect(service.login(validEmail, validPassword)).rejects.toThrow('JWT signing failed');
      });

      it('should throw error when database connection fails during login', async () => {
        const dbError = new Error('Database connection failed');
        mockLoginUseCase.execute.mockRejectedValue(dbError);

        await expect(service.login(validEmail, validPassword)).rejects.toThrow(dbError);
      });
    });

    describe('Edge Test Cases', () => {
      it('should handle very long email addresses', async () => {
        const longEmail = 'very.long.email.address.that.might.cause.issues@extremely-long-domain-name.com';
        
        mockLoginUseCase.execute.mockResolvedValue(mockUser);
        mockJwtService.sign.mockReturnValue('token');

        await service.login(longEmail, validPassword);

        expect(loginUseCase.execute).toHaveBeenCalledWith(longEmail, validPassword);
      });

      it('should handle special characters in email and password', async () => {
        const specialEmail = 'user+test@example.com';
        const specialPassword = 'P@ssw0rd!@#$%^&*()';

        mockLoginUseCase.execute.mockResolvedValue(mockUser);
        mockJwtService.sign.mockReturnValue('token');

        await service.login(specialEmail, specialPassword);

        expect(loginUseCase.execute).toHaveBeenCalledWith(specialEmail, specialPassword);
      });

      it('should handle user with missing optional email field', async () => {
        const userWithoutEmail = new UserEntity(
          'user-125',
          'username',
          'hashedpassword',
          'viewer'
          // No email parameter
        );

        mockLoginUseCase.execute.mockResolvedValue(userWithoutEmail);
        mockJwtService.sign.mockReturnValue('token');

        const result = await service.login('username', validPassword);

        expect(jwtService.sign).toHaveBeenNthCalledWith(1, {
          sub: userWithoutEmail.id,
          email: undefined, // Should handle undefined email
          role: userWithoutEmail.role,
        });

        expect(result).toHaveProperty('access_token');
        expect(result).toHaveProperty('refresh_token');
      });

      it('should handle empty configuration values gracefully', async () => {
        mockConfigService.get.mockImplementation((key: string) => {
          switch (key) {
            case 'JWT_REFRESH_TOKEN_SECRET':
              return ''; // Empty string
            case 'JWT_REFRESH_TOKEN_EXPIRES_IN':
              return ''; // Empty string
            default:
              return undefined;
          }
        });

        mockLoginUseCase.execute.mockResolvedValue(mockUser);
        mockJwtService.sign.mockReturnValue('token');

        await service.login(validEmail, validPassword);

        expect(jwtService.sign).toHaveBeenNthCalledWith(2, expect.any(Object), {
          secret: '',
          expiresIn: '', // Should use empty string from config
        });
      });

      it('should handle user with all possible roles', async () => {
        const roles = ['admin', 'staff', 'viewer'] as const;

        for (const role of roles) {
          const userWithRole = new UserEntity(
            `user-${role}`,
            `${role}@test.com`,
            'hashedpassword',
            role,
            `${role}@test.com`
          );

          mockLoginUseCase.execute.mockResolvedValue(userWithRole);
          mockJwtService.sign.mockReturnValue('token');

          const result = await service.login(`${role}@test.com`, validPassword);

          expect(jwtService.sign).toHaveBeenCalledWith(
            expect.objectContaining({ role }),
            expect.anything()
          );

          expect(result).toHaveProperty('access_token');
          expect(result).toHaveProperty('refresh_token');

          jest.clearAllMocks();
        }
      });
    });
  });

  describe('Service Dependencies', () => {
    it('should be properly initialized with all dependencies', () => {
      expect(service).toBeDefined();
      expect(registerUseCase).toBeDefined();
      expect(loginUseCase).toBeDefined();
      expect(jwtService).toBeDefined();
      expect(configService).toBeDefined();
    });

    it('should have proper method signatures', () => {
      expect(typeof service.register).toBe('function');
      expect(typeof service.login).toBe('function');
    });
  });
});
