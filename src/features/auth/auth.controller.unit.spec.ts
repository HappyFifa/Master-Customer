import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UnauthorizedException, BadRequestException, ConflictException } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { RegistrationDto } from './presentation/dto/RegistrationDto';
import { LoginDto } from './domain/entity/UserEntity';

describe('AuthController - Unit Tests', () => {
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

    // Reset mocks
    jest.clearAllMocks();
  });

  describe('register', () => {
    const validRegistrationDto: RegistrationDto = {
      company_nm: 'Test Company',
      company_email: 'test@company.com',
      company_phone: '+1234567890',
      domain_url: 'https://testcompany.com',
      logo_url: 'https://testcompany.com/logo.png',
      admin_full_nm: 'Admin User',
      admin_email: 'admin@testcompany.com',
      admin_passwd_hash: 'hashedpassword123',
      admin_phone: '+0987654321',
      trial_days: 30,
    };

    // Positive Test Cases
    describe('Positive Cases', () => {
      it('should register a new company successfully', async () => {
        const expectedResult = {
          company_id: 'company-123',
          admin_id: 'admin-123',
          ...validRegistrationDto,
        };

        mockAuthService.register.mockResolvedValue(expectedResult);

        const result = await controller.register(validRegistrationDto);

        expect(authService.register).toHaveBeenCalledWith(validRegistrationDto);
        expect(result).toEqual(expectedResult);
      });

      it('should register with minimal required fields', async () => {
        const minimalDto = {
          company_nm: 'Test Company',
          company_email: 'test@company.com',
          company_phone: '+1234567890',
          domain_url: 'https://testcompany.com',
          logo_url: 'https://testcompany.com/logo.png',
          admin_full_nm: 'Admin User',
          admin_email: 'admin@testcompany.com',
          admin_passwd_hash: 'hashedpassword123',
        };

        const expectedResult = {
          company_id: 'company-123',
          admin_id: 'admin-123',
          ...minimalDto,
        };

        mockAuthService.register.mockResolvedValue(expectedResult);

        const result = await controller.register(minimalDto);

        expect(authService.register).toHaveBeenCalledWith(minimalDto);
        expect(result).toEqual(expectedResult);
      });
    });

    // Negative Test Cases
    describe('Negative Cases', () => {
      it('should throw ConflictException when admin email already exists', async () => {
        mockAuthService.register.mockRejectedValue(
          new ConflictException('Admin email already exists')
        );

        await expect(controller.register(validRegistrationDto)).rejects.toThrow(
          ConflictException
        );
        expect(authService.register).toHaveBeenCalledWith(validRegistrationDto);
      });

      it('should throw ConflictException when company email already exists', async () => {
        mockAuthService.register.mockRejectedValue(
          new ConflictException('Company email already exists')
        );

        await expect(controller.register(validRegistrationDto)).rejects.toThrow(
          ConflictException
        );
        expect(authService.register).toHaveBeenCalledWith(validRegistrationDto);
      });

      it('should handle database errors gracefully', async () => {
        mockAuthService.register.mockRejectedValue(
          new Error('Database connection failed')
        );

        await expect(controller.register(validRegistrationDto)).rejects.toThrow(
          Error
        );
        expect(authService.register).toHaveBeenCalledWith(validRegistrationDto);
      });
    });

    // Edge Cases
    describe('Edge Cases', () => {
      it('should handle empty optional fields', async () => {
        const dtoWithEmptyOptionals = {
          ...validRegistrationDto,
          admin_phone: '',
          trial_days: 0,
        };

        const expectedResult = {
          company_id: 'company-123',
          admin_id: 'admin-123',
          ...dtoWithEmptyOptionals,
        };

        mockAuthService.register.mockResolvedValue(expectedResult);

        const result = await controller.register(dtoWithEmptyOptionals);

        expect(authService.register).toHaveBeenCalledWith(dtoWithEmptyOptionals);
        expect(result).toEqual(expectedResult);
      });

      it('should handle very long trial days', async () => {
        const dtoWithLongTrial = {
          ...validRegistrationDto,
          trial_days: 999999,
        };

        const expectedResult = {
          company_id: 'company-123',
          admin_id: 'admin-123',
          ...dtoWithLongTrial,
        };

        mockAuthService.register.mockResolvedValue(expectedResult);

        const result = await controller.register(dtoWithLongTrial);

        expect(authService.register).toHaveBeenCalledWith(dtoWithLongTrial);
        expect(result).toEqual(expectedResult);
      });
    });
  });

  describe('login', () => {
    const validLoginDto: LoginDto = {
      username: 'admin@testcompany.com',
      password: 'password123',
    };

    // Positive Test Cases
    describe('Positive Cases', () => {
      it('should login successfully with valid credentials', async () => {
        const expectedResult = {
          access_token: 'access-token-123',
          refresh_token: 'refresh-token-123',
        };

        mockAuthService.login.mockResolvedValue(expectedResult);

        const result = await controller.login(validLoginDto);

        expect(authService.login).toHaveBeenCalledWith(
          validLoginDto.username,
          validLoginDto.password
        );
        expect(result).toEqual(expectedResult);
      });

      it('should handle different username formats', async () => {
        const emailLoginDto = {
          username: 'user@example.com',
          password: 'password123',
        };

        const expectedResult = {
          access_token: 'access-token-123',
          refresh_token: 'refresh-token-123',
        };

        mockAuthService.login.mockResolvedValue(expectedResult);

        const result = await controller.login(emailLoginDto);

        expect(authService.login).toHaveBeenCalledWith(
          emailLoginDto.username,
          emailLoginDto.password
        );
        expect(result).toEqual(expectedResult);
      });
    });

    // Negative Test Cases
    describe('Negative Cases', () => {
      it('should throw UnauthorizedException for invalid credentials', async () => {
        mockAuthService.login.mockRejectedValue(
          new UnauthorizedException('Invalid credentials')
        );

        await expect(controller.login(validLoginDto)).rejects.toThrow(
          UnauthorizedException
        );
        expect(authService.login).toHaveBeenCalledWith(
          validLoginDto.username,
          validLoginDto.password
        );
      });

      it('should throw UnauthorizedException for non-existent user', async () => {
        mockAuthService.login.mockRejectedValue(
          new UnauthorizedException('Invalid credentials')
        );

        const nonExistentUserDto = {
          username: 'nonexistent@example.com',
          password: 'password123',
        };

        await expect(controller.login(nonExistentUserDto)).rejects.toThrow(
          UnauthorizedException
        );
        expect(authService.login).toHaveBeenCalledWith(
          nonExistentUserDto.username,
          nonExistentUserDto.password
        );
      });

      it('should handle service errors gracefully', async () => {
        mockAuthService.login.mockRejectedValue(
          new Error('Database connection failed')
        );

        await expect(controller.login(validLoginDto)).rejects.toThrow(Error);
        expect(authService.login).toHaveBeenCalledWith(
          validLoginDto.username,
          validLoginDto.password
        );
      });
    });

    // Edge Cases
    describe('Edge Cases', () => {
      it('should handle empty username', async () => {
        const emptyUsernameDto = {
          username: '',
          password: 'password123',
        };

        mockAuthService.login.mockRejectedValue(
          new BadRequestException('Username is required')
        );

        await expect(controller.login(emptyUsernameDto)).rejects.toThrow(
          BadRequestException
        );
      });

      it('should handle empty password', async () => {
        const emptyPasswordDto = {
          username: 'admin@testcompany.com',
          password: '',
        };

        mockAuthService.login.mockRejectedValue(
          new BadRequestException('Password is required')
        );

        await expect(controller.login(emptyPasswordDto)).rejects.toThrow(
          BadRequestException
        );
      });

      it('should handle special characters in credentials', async () => {
        const specialCharsDto = {
          username: 'admin+test@example.com',
          password: 'p@ssw0rd!@#$%',
        };

        const expectedResult = {
          access_token: 'access-token-123',
          refresh_token: 'refresh-token-123',
        };

        mockAuthService.login.mockResolvedValue(expectedResult);

        const result = await controller.login(specialCharsDto);

        expect(authService.login).toHaveBeenCalledWith(
          specialCharsDto.username,
          specialCharsDto.password
        );
        expect(result).toEqual(expectedResult);
      });
    });
  });

  describe('refresh', () => {
    const validRefreshToken = 'valid-refresh-token';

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

    // Positive Test Cases
    describe('Positive Cases', () => {
      it('should refresh token successfully with valid refresh token', async () => {
        const mockPayload = {
          sub: 'user-123',
          username: 'admin@testcompany.com',
          role: 'admin',
        };

        const newAccessToken = 'new-access-token';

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

      it('should handle different user roles', async () => {
        const mockPayload = {
          sub: 'user-456',
          username: 'staff@testcompany.com',
          role: 'staff',
        };

        const newAccessToken = 'new-access-token-staff';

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
    });

    // Negative Test Cases
    describe('Negative Cases', () => {
      it('should throw UnauthorizedException for invalid refresh token', async () => {
        mockJwtService.verify.mockImplementation(() => {
          throw new Error('Invalid token');
        });

        await expect(controller.refresh('invalid-token')).rejects.toThrow(
          UnauthorizedException
        );
        expect(jwtService.verify).toHaveBeenCalledWith('invalid-token', {
          secret: 'refresh-secret',
        });
      });

      it('should throw UnauthorizedException for expired refresh token', async () => {
        mockJwtService.verify.mockImplementation(() => {
          throw new Error('Token expired');
        });

        await expect(controller.refresh('expired-token')).rejects.toThrow(
          UnauthorizedException
        );
        expect(jwtService.verify).toHaveBeenCalledWith('expired-token', {
          secret: 'refresh-secret',
        });
      });

      it('should handle malformed refresh token', async () => {
        mockJwtService.verify.mockImplementation(() => {
          throw new Error('Malformed token');
        });

        await expect(controller.refresh('malformed.token')).rejects.toThrow(
          UnauthorizedException
        );
      });
    });

    // Edge Cases
    describe('Edge Cases', () => {
      it('should handle empty refresh token', async () => {
        mockJwtService.verify.mockImplementation(() => {
          throw new Error('No token provided');
        });

        await expect(controller.refresh('')).rejects.toThrow(
          UnauthorizedException
        );
      });

      it('should handle null refresh token', async () => {
        mockJwtService.verify.mockImplementation(() => {
          throw new Error('No token provided');
        });

        await expect(controller.refresh(null as any)).rejects.toThrow(
          UnauthorizedException
        );
      });

      it('should handle undefined refresh token', async () => {
        mockJwtService.verify.mockImplementation(() => {
          throw new Error('No token provided');
        });

        await expect(controller.refresh(undefined as any)).rejects.toThrow(
          UnauthorizedException
        );
      });
    });
  });

  describe('Controller Initialization', () => {
    it('should be defined', () => {
      expect(controller).toBeDefined();
    });

    it('should have authService injected', () => {
      expect(authService).toBeDefined();
    });

    it('should have jwtService injected', () => {
      expect(jwtService).toBeDefined();
    });

    it('should have configService injected', () => {
      expect(configService).toBeDefined();
    });
  });
});
