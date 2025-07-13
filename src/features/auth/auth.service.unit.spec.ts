import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterUseCase } from './domain/usecase/AuthRegisterUsecase';
import { LoginUseCase } from './domain/usecase/AuthLoginUsecase';
import { CompanyEntity, UserEntity } from './domain/entity/UserEntity';
import { RegistrationDto } from './presentation/dto/RegistrationDto';

describe('AuthService - Unit Tests', () => {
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

    // Reset mocks
    jest.clearAllMocks();

    // Default config mock setup
    mockConfigService.get.mockImplementation((key: string) => {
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

        const expectedResult = {
          ...expectedCompanyEntity,
          company_id: 'company-123',
          admin_id: 'admin-123',
        };

        mockRegisterUseCase.execute.mockResolvedValue(expectedResult);

        const result = await service.register(validRegistrationDto);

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
          })
        );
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
          ...minimalDto,
          company_id: 'company-123',
          admin_id: 'admin-123',
        };

        mockRegisterUseCase.execute.mockResolvedValue(expectedResult);

        const result = await service.register(minimalDto);

        expect(registerUseCase.execute).toHaveBeenCalledWith(
          expect.objectContaining({
            company_nm: minimalDto.company_nm,
            company_email: minimalDto.company_email,
            company_phone: minimalDto.company_phone,
            domain_url: minimalDto.domain_url,
            logo_url: minimalDto.logo_url,
            admin_full_nm: minimalDto.admin_full_nm,
            admin_email: minimalDto.admin_email,
            admin_passwd_hash: minimalDto.admin_passwd_hash,
          })
        );
        expect(result).toEqual(expectedResult);
      });

      it('should handle large trial days', async () => {
        const dtoWithLargeTrial = {
          ...validRegistrationDto,
          trial_days: 365,
        };

        const expectedResult = {
          ...dtoWithLargeTrial,
          company_id: 'company-123',
          admin_id: 'admin-123',
        };

        mockRegisterUseCase.execute.mockResolvedValue(expectedResult);

        const result = await service.register(dtoWithLargeTrial);

        expect(registerUseCase.execute).toHaveBeenCalledWith(
          expect.objectContaining({
            trial_days: 365,
          })
        );
        expect(result).toEqual(expectedResult);
      });
    });

    // Negative Test Cases
    describe('Negative Cases', () => {
      it('should throw ConflictException when admin email already exists', async () => {
        mockRegisterUseCase.execute.mockRejectedValue(
          new ConflictException('Admin email already exists')
        );

        await expect(service.register(validRegistrationDto)).rejects.toThrow(
          ConflictException
        );
        expect(registerUseCase.execute).toHaveBeenCalled();
      });

      it('should throw ConflictException when company email already exists', async () => {
        mockRegisterUseCase.execute.mockRejectedValue(
          new ConflictException('Company email already exists')
        );

        await expect(service.register(validRegistrationDto)).rejects.toThrow(
          ConflictException
        );
        expect(registerUseCase.execute).toHaveBeenCalled();
      });

      it('should rethrow database errors', async () => {
        const dbError = new Error('Database connection failed');
        mockRegisterUseCase.execute.mockRejectedValue(dbError);

        await expect(service.register(validRegistrationDto)).rejects.toThrow(
          'Database connection failed'
        );
        expect(registerUseCase.execute).toHaveBeenCalled();
      });
    });

    // Edge Cases
    describe('Edge Cases', () => {
      it('should handle empty optional fields', async () => {
        const dtoWithEmptyOptionals = {
          ...validRegistrationDto,
          admin_phone: undefined,
          trial_days: undefined,
        };

        const expectedResult = {
          ...dtoWithEmptyOptionals,
          company_id: 'company-123',
          admin_id: 'admin-123',
        };

        mockRegisterUseCase.execute.mockResolvedValue(expectedResult);

        const result = await service.register(dtoWithEmptyOptionals);

        expect(registerUseCase.execute).toHaveBeenCalledWith(
          expect.objectContaining({
            admin_phone: undefined,
            trial_days: undefined,
          })
        );
        expect(result).toEqual(expectedResult);
      });

      it('should handle zero trial days', async () => {
        const dtoWithZeroTrial = {
          ...validRegistrationDto,
          trial_days: 0,
        };

        const expectedResult = {
          ...dtoWithZeroTrial,
          company_id: 'company-123',
          admin_id: 'admin-123',
        };

        mockRegisterUseCase.execute.mockResolvedValue(expectedResult);

        const result = await service.register(dtoWithZeroTrial);

        expect(registerUseCase.execute).toHaveBeenCalledWith(
          expect.objectContaining({
            trial_days: 0,
          })
        );
        expect(result).toEqual(expectedResult);
      });
    });
  });

  describe('login', () => {
    const validEmail = 'admin@testcompany.com';
    const validPassword = 'password123';

    const mockUser = new UserEntity(
      'user-123',
      'admin@testcompany.com',
      'hashedpassword',
      'admin',
      'admin@testcompany.com'
    );

    // Positive Test Cases
    describe('Positive Cases', () => {
      it('should login successfully with valid credentials', async () => {
        const accessToken = 'access-token-123';
        const refreshToken = 'refresh-token-123';

        mockLoginUseCase.execute.mockResolvedValue(mockUser);
        mockJwtService.sign
          .mockReturnValueOnce(accessToken)
          .mockReturnValueOnce(refreshToken);

        const result = await service.login(validEmail, validPassword);

        expect(loginUseCase.execute).toHaveBeenCalledWith(validEmail, validPassword);
        
        // Check access token generation
        expect(jwtService.sign).toHaveBeenCalledWith({
          sub: mockUser.id,
          email: mockUser.email,
          role: mockUser.role,
        });
        
        // Check refresh token generation
        expect(jwtService.sign).toHaveBeenCalledWith(
          {
            sub: mockUser.id,
            email: mockUser.email,
            role: mockUser.role,
          },
          {
            secret: 'refresh-secret',
            expiresIn: '7d',
          }
        );

        expect(result).toEqual({
          access_token: accessToken,
          refresh_token: refreshToken,
        });
      });

      it('should handle different user roles', async () => {
        const staffUser = new UserEntity(
          'user-456',
          'staff@testcompany.com',
          'hashedpassword',
          'staff',
          'staff@testcompany.com'
        );

        const accessToken = 'access-token-staff';
        const refreshToken = 'refresh-token-staff';

        mockLoginUseCase.execute.mockResolvedValue(staffUser);
        mockJwtService.sign
          .mockReturnValueOnce(accessToken)
          .mockReturnValueOnce(refreshToken);

        const result = await service.login('staff@testcompany.com', validPassword);

        expect(loginUseCase.execute).toHaveBeenCalledWith('staff@testcompany.com', validPassword);
        expect(jwtService.sign).toHaveBeenCalledWith({
          sub: staffUser.id,
          email: staffUser.email,
          role: staffUser.role,
        });

        expect(result).toEqual({
          access_token: accessToken,
          refresh_token: refreshToken,
        });
      });

      it('should handle config with quotes in refresh token expires', async () => {
        mockConfigService.get.mockImplementation((key: string) => {
          switch (key) {
            case 'JWT_REFRESH_TOKEN_SECRET':
              return 'refresh-secret';
            case 'JWT_REFRESH_TOKEN_EXPIRES_IN':
              return '"7d"'; // With quotes
            default:
              return undefined;
          }
        });

        const accessToken = 'access-token-123';
        const refreshToken = 'refresh-token-123';

        mockLoginUseCase.execute.mockResolvedValue(mockUser);
        mockJwtService.sign
          .mockReturnValueOnce(accessToken)
          .mockReturnValueOnce(refreshToken);

        const result = await service.login(validEmail, validPassword);

        expect(jwtService.sign).toHaveBeenCalledWith(
          {
            sub: mockUser.id,
            email: mockUser.email,
            role: mockUser.role,
          },
          {
            secret: 'refresh-secret',
            expiresIn: '7d', // Quotes should be removed
          }
        );

        expect(result).toEqual({
          access_token: accessToken,
          refresh_token: refreshToken,
        });
      });
    });

    // Negative Test Cases
    describe('Negative Cases', () => {
      it('should throw UnauthorizedException for invalid credentials', async () => {
        mockLoginUseCase.execute.mockRejectedValue(
          new UnauthorizedException('Invalid credentials')
        );

        await expect(service.login(validEmail, 'wrongpassword')).rejects.toThrow(
          UnauthorizedException
        );
        expect(loginUseCase.execute).toHaveBeenCalledWith(validEmail, 'wrongpassword');
      });

      it('should throw UnauthorizedException for non-existent user', async () => {
        mockLoginUseCase.execute.mockRejectedValue(
          new UnauthorizedException('Invalid credentials')
        );

        await expect(service.login('nonexistent@example.com', validPassword)).rejects.toThrow(
          UnauthorizedException
        );
        expect(loginUseCase.execute).toHaveBeenCalledWith('nonexistent@example.com', validPassword);
      });

      it('should handle database errors gracefully', async () => {
        const dbError = new Error('Database connection failed');
        mockLoginUseCase.execute.mockRejectedValue(dbError);

        await expect(service.login(validEmail, validPassword)).rejects.toThrow(
          'Database connection failed'
        );
        expect(loginUseCase.execute).toHaveBeenCalledWith(validEmail, validPassword);
      });
    });

    // Edge Cases
    describe('Edge Cases', () => {
      it('should handle empty email', async () => {
        mockLoginUseCase.execute.mockRejectedValue(
          new UnauthorizedException('Invalid credentials')
        );

        await expect(service.login('', validPassword)).rejects.toThrow(
          UnauthorizedException
        );
        expect(loginUseCase.execute).toHaveBeenCalledWith('', validPassword);
      });

      it('should handle empty password', async () => {
        mockLoginUseCase.execute.mockRejectedValue(
          new UnauthorizedException('Invalid credentials')
        );

        await expect(service.login(validEmail, '')).rejects.toThrow(
          UnauthorizedException
        );
        expect(loginUseCase.execute).toHaveBeenCalledWith(validEmail, '');
      });

      it('should handle null values', async () => {
        mockLoginUseCase.execute.mockRejectedValue(
          new UnauthorizedException('Invalid credentials')
        );

        await expect(service.login(null as any, null as any)).rejects.toThrow(
          UnauthorizedException
        );
        expect(loginUseCase.execute).toHaveBeenCalledWith(null, null);
      });

      it('should handle undefined values', async () => {
        mockLoginUseCase.execute.mockRejectedValue(
          new UnauthorizedException('Invalid credentials')
        );

        await expect(service.login(undefined as any, undefined as any)).rejects.toThrow(
          UnauthorizedException
        );
        expect(loginUseCase.execute).toHaveBeenCalledWith(undefined, undefined);
      });

      it('should handle missing refresh token config', async () => {
        mockConfigService.get.mockImplementation((key: string) => {
          switch (key) {
            case 'JWT_REFRESH_TOKEN_SECRET':
              return 'refresh-secret';
            case 'JWT_REFRESH_TOKEN_EXPIRES_IN':
              return undefined;
            default:
              return undefined;
          }
        });

        const accessToken = 'access-token-123';
        const refreshToken = 'refresh-token-123';

        mockLoginUseCase.execute.mockResolvedValue(mockUser);
        mockJwtService.sign
          .mockReturnValueOnce(accessToken)
          .mockReturnValueOnce(refreshToken);

        const result = await service.login(validEmail, validPassword);

        expect(jwtService.sign).toHaveBeenCalledWith(
          {
            sub: mockUser.id,
            email: mockUser.email,
            role: mockUser.role,
          },
          {
            secret: 'refresh-secret',
            expiresIn: '15m', // Default fallback
          }
        );

        expect(result).toEqual({
          access_token: accessToken,
          refresh_token: refreshToken,
        });
      });
    });
  });

  describe('Service Initialization', () => {
    it('should be defined', () => {
      expect(service).toBeDefined();
    });

    it('should have registerUseCase injected', () => {
      expect(registerUseCase).toBeDefined();
    });

    it('should have loginUseCase injected', () => {
      expect(loginUseCase).toBeDefined();
    });

    it('should have jwtService injected', () => {
      expect(jwtService).toBeDefined();
    });

    it('should have configService injected', () => {
      expect(configService).toBeDefined();
    });
  });
});
