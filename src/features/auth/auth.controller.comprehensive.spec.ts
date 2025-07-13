import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UnauthorizedException, BadRequestException } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { RegistrationDto } from './presentation/dto/RegistrationDto';
import { LoginDto } from './domain/entity/UserEntity';

describe('AuthController - Comprehensive Unit Tests', () => {
  let controller: AuthController;
  let authService: AuthService;
  let jwtService: JwtService;
  let configService: ConfigService;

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
        {
          provide: AuthService,
          useValue: mockAuthService,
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

    controller = module.get<AuthController>(AuthController);
    authService = module.get<AuthService>(AuthService);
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
      it('should register a new user successfully with all required fields', async () => {
        const expectedResponse = {
          id: 'user-123',
          company_id: 'company-123',
          message: 'User registered successfully',
          admin_user: {
            id: 'admin-123',
            email: 'admin@test.com',
            role: 'admin'
          }
        };

        mockAuthService.register.mockResolvedValue(expectedResponse);

        const result = await controller.register(validRegistrationDto);

        expect(authService.register).toHaveBeenCalledWith(validRegistrationDto);
        expect(authService.register).toHaveBeenCalledTimes(1);
        expect(result).toEqual(expectedResponse);
      });

      it('should register with optional fields (trial_days and admin_phone)', async () => {
        const dtoWithOptionals = {
          ...validRegistrationDto,
          trial_days: 45,
          admin_phone: '+9999999999'
        };

        const expectedResponse = {
          id: 'user-124',
          company_id: 'company-124',
          message: 'User registered successfully'
        };

        mockAuthService.register.mockResolvedValue(expectedResponse);

        const result = await controller.register(dtoWithOptionals);

        expect(authService.register).toHaveBeenCalledWith(dtoWithOptionals);
        expect(result).toEqual(expectedResponse);
      });

      it('should register without optional fields', async () => {
        const { trial_days, admin_phone, ...dtoWithoutOptionals } = validRegistrationDto;

        const expectedResponse = {
          id: 'user-125',
          company_id: 'company-125',
          message: 'User registered successfully'
        };

        mockAuthService.register.mockResolvedValue(expectedResponse);

        const result = await controller.register(dtoWithoutOptionals as RegistrationDto);

        expect(authService.register).toHaveBeenCalledWith(dtoWithoutOptionals);
        expect(result).toEqual(expectedResponse);
      });
    });

    describe('Negative Test Cases', () => {
      it('should throw error when authService.register fails with duplicate email', async () => {
        const error = new BadRequestException('Email already exists');
        mockAuthService.register.mockRejectedValue(error);

        await expect(controller.register(validRegistrationDto)).rejects.toThrow(error);
        expect(authService.register).toHaveBeenCalledWith(validRegistrationDto);
      });

      it('should throw error when authService.register fails with database error', async () => {
        const error = new Error('Database connection failed');
        mockAuthService.register.mockRejectedValue(error);

        await expect(controller.register(validRegistrationDto)).rejects.toThrow(error);
        expect(authService.register).toHaveBeenCalledWith(validRegistrationDto);
      });

      it('should throw error when authService.register fails with validation error', async () => {
        const error = new BadRequestException('Invalid company data');
        mockAuthService.register.mockRejectedValue(error);

        await expect(controller.register(validRegistrationDto)).rejects.toThrow(error);
      });
    });

    describe('Edge Test Cases', () => {
      it('should handle very long string inputs', async () => {
        const longStringDto = {
          ...validRegistrationDto,
          company_nm: 'A'.repeat(255),
          admin_full_nm: 'B'.repeat(255)
        };

        const expectedResponse = { id: 'user-126', message: 'User registered successfully' };
        mockAuthService.register.mockResolvedValue(expectedResponse);

        const result = await controller.register(longStringDto);

        expect(authService.register).toHaveBeenCalledWith(longStringDto);
        expect(result).toEqual(expectedResponse);
      });

      it('should handle special characters in company name', async () => {
        const specialCharDto = {
          ...validRegistrationDto,
          company_nm: 'Test & Company Ltd. (2024)',
          admin_full_nm: 'José María O\'Connor'
        };

        const expectedResponse = { id: 'user-127', message: 'User registered successfully' };
        mockAuthService.register.mockResolvedValue(expectedResponse);

        const result = await controller.register(specialCharDto);

        expect(authService.register).toHaveBeenCalledWith(specialCharDto);
        expect(result).toEqual(expectedResponse);
      });

      it('should handle minimum trial_days value', async () => {
        const minTrialDto = {
          ...validRegistrationDto,
          trial_days: 1
        };

        const expectedResponse = { id: 'user-128', message: 'User registered successfully' };
        mockAuthService.register.mockResolvedValue(expectedResponse);

        const result = await controller.register(minTrialDto);

        expect(authService.register).toHaveBeenCalledWith(minTrialDto);
        expect(result).toEqual(expectedResponse);
      });

      it('should handle maximum trial_days value', async () => {
        const maxTrialDto = {
          ...validRegistrationDto,
          trial_days: 365
        };

        const expectedResponse = { id: 'user-129', message: 'User registered successfully' };
        mockAuthService.register.mockResolvedValue(expectedResponse);

        const result = await controller.register(maxTrialDto);

        expect(authService.register).toHaveBeenCalledWith(maxTrialDto);
        expect(result).toEqual(expectedResponse);
      });
    });
  });

  describe('login', () => {
    const validLoginDto: LoginDto = {
      username: 'admin@test.com',
      password: 'password123'
    };

    describe('Positive Test Cases', () => {
      it('should login user successfully with valid credentials', async () => {
        const expectedServiceResponse = {
          access_token: 'access-token-123',
          refresh_token: 'refresh-token-123'
        };

        mockAuthService.login.mockResolvedValue(expectedServiceResponse);

        const result = await controller.login(validLoginDto);

        expect(authService.login).toHaveBeenCalledWith(validLoginDto.username, validLoginDto.password);
        expect(result).toEqual({ access_token: expectedServiceResponse.access_token, refresh_token: expectedServiceResponse.refresh_token });
      });

      it('should login with email format username', async () => {
        const emailLoginDto = {
          username: 'user@example.com',
          password: 'securePassword123'
        };

        const expectedServiceResponse = {
          access_token: 'access-token-124',
          refresh_token: 'refresh-token-124'
        };

        mockAuthService.login.mockResolvedValue(expectedServiceResponse);

        const result = await controller.login(emailLoginDto);

        expect(authService.login).toHaveBeenCalledWith(emailLoginDto.username, emailLoginDto.password);
        expect(result).toEqual({ access_token: expectedServiceResponse.access_token, refresh_token: expectedServiceResponse.refresh_token });
      });

      it('should log successful login attempt', async () => {
        const consoleSpy = jest.spyOn(console, 'info').mockImplementation();
        
        const expectedServiceResponse = {
          access_token: 'access-token-125',
          refresh_token: 'refresh-token-125'
        };

        mockAuthService.login.mockResolvedValue(expectedServiceResponse);

        await controller.login(validLoginDto);

        expect(consoleSpy).toHaveBeenCalledWith('AuthController.login', {
          username: validLoginDto.username,
          token: expectedServiceResponse.access_token,
        });

        consoleSpy.mockRestore();
      });
    });

    describe('Negative Test Cases', () => {
      it('should throw UnauthorizedException for invalid credentials', async () => {
        const error = new UnauthorizedException('Invalid credentials');
        mockAuthService.login.mockRejectedValue(error);

        await expect(controller.login(validLoginDto)).rejects.toThrow(UnauthorizedException);
        expect(authService.login).toHaveBeenCalledWith(validLoginDto.username, validLoginDto.password);
      });

      it('should throw error for non-existent user', async () => {
        const error = new UnauthorizedException('User not found');
        mockAuthService.login.mockRejectedValue(error);

        await expect(controller.login(validLoginDto)).rejects.toThrow(UnauthorizedException);
      });

      it('should log error on failed login attempt', async () => {
        const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
        const error = new UnauthorizedException('Invalid credentials');
        
        mockAuthService.login.mockRejectedValue(error);

        await expect(controller.login(validLoginDto)).rejects.toThrow(UnauthorizedException);

        expect(consoleSpy).toHaveBeenCalledWith('AuthController.login error', {
          username: validLoginDto.username,
          error: error.message,
        });

        consoleSpy.mockRestore();
      });

      it('should handle database connection errors during login', async () => {
        const error = new Error('Database connection failed');
        mockAuthService.login.mockRejectedValue(error);

        await expect(controller.login(validLoginDto)).rejects.toThrow(error);
      });
    });

    describe('Edge Test Cases', () => {
      it('should handle very long username', async () => {
        const longUsernameDto = {
          username: 'very.long.username.that.might.cause.issues@extremely-long-domain-name-that-could-potentially-cause-buffer-overflow.com',
          password: 'password123'
        };

        const error = new UnauthorizedException('Invalid credentials');
        mockAuthService.login.mockRejectedValue(error);

        await expect(controller.login(longUsernameDto)).rejects.toThrow(UnauthorizedException);
      });

      it('should handle empty password gracefully', async () => {
        const emptyPasswordDto = {
          username: 'user@test.com',
          password: ''
        };

        const error = new UnauthorizedException('Invalid credentials');
        mockAuthService.login.mockRejectedValue(error);

        await expect(controller.login(emptyPasswordDto)).rejects.toThrow(UnauthorizedException);
      });

      it('should handle special characters in credentials', async () => {
        const specialCharDto = {
          username: 'user+test@example.com',
          password: 'P@ssw0rd!@#$%^&*()'
        };

        const expectedServiceResponse = {
          access_token: 'access-token-126',
          refresh_token: 'refresh-token-126'
        };

        mockAuthService.login.mockResolvedValue(expectedServiceResponse);

        const result = await controller.login(specialCharDto);

        expect(authService.login).toHaveBeenCalledWith(specialCharDto.username, specialCharDto.password);
        expect(result).toEqual({ access_token: expectedServiceResponse.access_token, refresh_token: expectedServiceResponse.refresh_token });
      });
    });
  });

  describe('refresh', () => {
    const validRefreshToken = 'valid-refresh-token-123';

    beforeEach(() => {
      mockConfigService.get.mockImplementation((key: string) => {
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
      it('should refresh token successfully with valid refresh token', async () => {
        const mockPayload = {
          sub: 'user-123',
          username: 'user@test.com',
          role: 'admin'
        };

        const newAccessToken = 'new-access-token-123';

        mockJwtService.verify.mockReturnValue(mockPayload);
        mockJwtService.sign.mockReturnValue(newAccessToken);

        const result = await controller.refresh(validRefreshToken);

        expect(jwtService.verify).toHaveBeenCalledWith(validRefreshToken, {
          secret: 'refresh-secret',
        });

        expect(jwtService.sign).toHaveBeenCalledWith(
          {
            sub: mockPayload.sub,
            username: mockPayload.username,
            role: mockPayload.role,
          },
          {
            secret: 'access-secret',
            expiresIn: '15m',
          }
        );

        expect(result).toEqual({ access_token: newAccessToken });
      });

      it('should handle different user roles during refresh', async () => {
        const mockPayload = {
          sub: 'user-124',
          username: 'staff@test.com',
          role: 'staff'
        };

        const newAccessToken = 'new-access-token-124';

        mockJwtService.verify.mockReturnValue(mockPayload);
        mockJwtService.sign.mockReturnValue(newAccessToken);

        const result = await controller.refresh(validRefreshToken);

        expect(jwtService.sign).toHaveBeenCalledWith(
          expect.objectContaining({ role: 'staff' }),
          expect.any(Object)
        );

        expect(result).toEqual({ access_token: newAccessToken });
      });
    });

    describe('Negative Test Cases', () => {
      it('should throw UnauthorizedException for invalid refresh token', async () => {
        const invalidToken = 'invalid-refresh-token';
        mockJwtService.verify.mockImplementation(() => {
          throw new Error('jwt malformed');
        });

        await expect(controller.refresh(invalidToken)).rejects.toThrow(UnauthorizedException);
        await expect(controller.refresh(invalidToken)).rejects.toThrow('Refresh token invalid or expired');
      });

      it('should throw UnauthorizedException for expired refresh token', async () => {
        const expiredToken = 'expired-refresh-token';
        mockJwtService.verify.mockImplementation(() => {
          throw new Error('jwt expired');
        });

        await expect(controller.refresh(expiredToken)).rejects.toThrow(UnauthorizedException);
      });

      it('should throw UnauthorizedException for tampered refresh token', async () => {
        const tamperedToken = 'tampered-refresh-token';
        mockJwtService.verify.mockImplementation(() => {
          throw new Error('invalid signature');
        });

        await expect(controller.refresh(tamperedToken)).rejects.toThrow(UnauthorizedException);
      });
    });

    describe('Edge Test Cases', () => {
      it('should handle very long refresh token', async () => {
        const longToken = 'a'.repeat(1000);
        mockJwtService.verify.mockImplementation(() => {
          throw new Error('jwt malformed');
        });

        await expect(controller.refresh(longToken)).rejects.toThrow(UnauthorizedException);
      });

      it('should handle empty refresh token', async () => {
        const emptyToken = '';
        mockJwtService.verify.mockImplementation(() => {
          throw new Error('jwt must be provided');
        });

        await expect(controller.refresh(emptyToken)).rejects.toThrow(UnauthorizedException);
      });

      it('should handle null refresh token', async () => {
        const nullToken = null as any;
        mockJwtService.verify.mockImplementation(() => {
          throw new Error('jwt must be a string');
        });

        await expect(controller.refresh(nullToken)).rejects.toThrow(UnauthorizedException);
      });

      it('should handle refresh token with missing claims', async () => {
        const mockPayload = {
          sub: 'user-125'
          // Missing username and role
        };

        const newAccessToken = 'new-access-token-125';

        mockJwtService.verify.mockReturnValue(mockPayload);
        mockJwtService.sign.mockReturnValue(newAccessToken);

        const result = await controller.refresh(validRefreshToken);

        expect(jwtService.sign).toHaveBeenCalledWith(
          {
            sub: mockPayload.sub,
            username: undefined,
            role: undefined,
          },
          expect.any(Object)
        );

        expect(result).toEqual({ access_token: newAccessToken });
      });
    });
  });

  describe('Controller Dependencies', () => {
    it('should be properly initialized with all dependencies', () => {
      expect(controller).toBeDefined();
      expect(authService).toBeDefined();
      expect(jwtService).toBeDefined();
      expect(configService).toBeDefined();
    });

    it('should have proper method signatures', () => {
      expect(typeof controller.register).toBe('function');
      expect(typeof controller.login).toBe('function');
      expect(typeof controller.refresh).toBe('function');
    });
  });
});
