import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UnauthorizedException } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { RegistrationDto } from './presentation/dto/RegistrationDto';
import { LoginDto } from './domain/entity/UserEntity';

describe('AuthController', () => {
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

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('register', () => {
    it('should register a new user successfully', async () => {
      const registrationDto: RegistrationDto = {
        company_nm: 'Test Company',
        company_email: 'test@company.com',
        company_phone: '1234567890',
        domain_url: 'https://test.com',
        logo_url: 'https://test.com/logo.png',
        admin_full_nm: 'John Doe',
        admin_email: 'admin@test.com',
        admin_passwd_hash: 'hashedpassword',
        admin_phone: '0987654321',
        trial_days: 30,
      };

      const expectedResponse = {
        id: '1',
        message: 'User registered successfully',
      };

      mockAuthService.register.mockResolvedValue(expectedResponse);

      const result = await controller.register(registrationDto);

      expect(authService.register).toHaveBeenCalledWith(registrationDto);
      expect(result).toEqual(expectedResponse);
    });

    it('should throw error when registration fails', async () => {
      const registrationDto: RegistrationDto = {
        company_nm: 'Test Company',
        company_email: 'test@company.com',
        company_phone: '1234567890',
        domain_url: 'https://test.com',
        logo_url: 'https://test.com/logo.png',
        admin_full_nm: 'John Doe',
        admin_email: 'admin@test.com',
        admin_passwd_hash: 'hashedpassword',
        admin_phone: '0987654321',
        trial_days: 30,
      };

      const error = new Error('Registration failed');
      mockAuthService.register.mockRejectedValue(error);

      await expect(controller.register(registrationDto)).rejects.toThrow(error);
      expect(authService.register).toHaveBeenCalledWith(registrationDto);
    });
  });

  describe('login', () => {
    it('should login user successfully', async () => {
      const loginDto: LoginDto = {
        username: 'testuser',
        password: 'password123',
      };

      const mockLoginResponse = {
        access_token: 'mock-access-token',
        refresh_token: 'mock-refresh-token',
      };

      mockAuthService.login.mockResolvedValue(mockLoginResponse);

      // Mock console methods to avoid test output pollution
      const consoleSpy = jest.spyOn(console, 'info').mockImplementation();

      const result = await controller.login(loginDto);

      expect(authService.login).toHaveBeenCalledWith(loginDto.username, loginDto.password);
      expect(result).toEqual({ access_token: mockLoginResponse.access_token });
      expect(consoleSpy).toHaveBeenCalledWith('AuthController.login', {
        username: loginDto.username,
        token: mockLoginResponse.access_token,
      });

      consoleSpy.mockRestore();
    });

    it('should handle login error and log it', async () => {
      const loginDto: LoginDto = {
        username: 'testuser',
        password: 'wrongpassword',
      };

      const error = new Error('Invalid credentials');
      mockAuthService.login.mockRejectedValue(error);

      // Mock console methods
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      await expect(controller.login(loginDto)).rejects.toThrow(error);
      expect(authService.login).toHaveBeenCalledWith(loginDto.username, loginDto.password);
      expect(consoleErrorSpy).toHaveBeenCalledWith('AuthController.login error', {
        username: loginDto.username,
        error: error.message,
      });

      consoleErrorSpy.mockRestore();
    });
  });

  describe('refresh', () => {
    it('should refresh access token successfully', async () => {
      const refreshToken = 'valid-refresh-token';
      const mockPayload = {
        sub: 'user-id',
        username: 'testuser',
        role: 'admin',
      };
      const newAccessToken = 'new-access-token';

      mockConfigService.get
        .mockReturnValueOnce('refresh-secret') // JWT_REFRESH_TOKEN_SECRET
        .mockReturnValueOnce('access-secret') // JWT_ACCESS_TOKEN_SECRET
        .mockReturnValueOnce('1h'); // JWT_ACCESS_TOKEN_EXPIRES_IN

      mockJwtService.verify.mockReturnValue(mockPayload);
      mockJwtService.sign.mockReturnValue(newAccessToken);

      const result = await controller.refresh(refreshToken);

      expect(jwtService.verify).toHaveBeenCalledWith(refreshToken, {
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
          expiresIn: '1h',
        },
      );
      expect(result).toEqual({ access_token: newAccessToken });
    });

    it('should throw UnauthorizedException when refresh token is invalid', async () => {
      const refreshToken = 'invalid-refresh-token';

      mockConfigService.get.mockReturnValue('refresh-secret');
      mockJwtService.verify.mockImplementation(() => {
        throw new Error('Invalid token');
      });

      await expect(controller.refresh(refreshToken)).rejects.toThrow(
        new UnauthorizedException('Refresh token invalid or expired'),
      );

      expect(jwtService.verify).toHaveBeenCalledWith(refreshToken, {
        secret: 'refresh-secret',
      });
    });

    it('should throw UnauthorizedException when refresh token is expired', async () => {
      const refreshToken = 'expired-refresh-token';

      mockConfigService.get.mockReturnValue('refresh-secret');
      mockJwtService.verify.mockImplementation(() => {
        throw new Error('Token expired');
      });

      await expect(controller.refresh(refreshToken)).rejects.toThrow(
        new UnauthorizedException('Refresh token invalid or expired'),
      );

      expect(jwtService.verify).toHaveBeenCalledWith(refreshToken, {
        secret: 'refresh-secret',
      });
    });
  });

  describe('integration with dependencies', () => {
    it('should properly inject all dependencies', () => {
      expect(controller).toBeDefined();
      expect(authService).toBeDefined();
      expect(jwtService).toBeDefined();
      expect(configService).toBeDefined();
    });

    it('should handle multiple sequential operations', async () => {
      // Test registration followed by login
      const registrationDto: RegistrationDto = {
        company_nm: 'Test Company',
        company_email: 'test@company.com',
        company_phone: '1234567890',
        domain_url: 'https://test.com',
        logo_url: 'https://test.com/logo.png',
        admin_full_nm: 'John Doe',
        admin_email: 'admin@test.com',
        admin_passwd_hash: 'hashedpassword',
      };

      const loginDto: LoginDto = {
        username: 'testuser',
        password: 'password123',
      };

      const registrationResponse = { id: '1', message: 'User registered successfully' };
      const loginResponse = { access_token: 'token', refresh_token: 'refresh' };

      mockAuthService.register.mockResolvedValue(registrationResponse);
      mockAuthService.login.mockResolvedValue(loginResponse);

      const consoleSpy = jest.spyOn(console, 'info').mockImplementation();

      // Register user
      const regResult = await controller.register(registrationDto);
      expect(regResult).toEqual(registrationResponse);

      // Login user
      const loginResult = await controller.login(loginDto);
      expect(loginResult).toEqual({ access_token: loginResponse.access_token });

      expect(authService.register).toHaveBeenCalledWith(registrationDto);
      expect(authService.login).toHaveBeenCalledWith(loginDto.username, loginDto.password);

      consoleSpy.mockRestore();
    });
  });

  describe('edge cases', () => {
    it('should handle registration with minimal required data', async () => {
      const minimalRegistrationDto: RegistrationDto = {
        company_nm: 'Min Company',
        company_email: 'min@company.com',
        company_phone: '123',
        domain_url: 'https://min.com',
        logo_url: 'https://min.com/logo.png',
        admin_full_nm: 'Admin',
        admin_email: 'admin@min.com',
        admin_passwd_hash: 'hash',
      };

      const expectedResponse = { id: '2', message: 'Minimal user registered' };
      mockAuthService.register.mockResolvedValue(expectedResponse);

      const result = await controller.register(minimalRegistrationDto);

      expect(authService.register).toHaveBeenCalledWith(minimalRegistrationDto);
      expect(result).toEqual(expectedResponse);
    });

    it('should handle empty refresh token', async () => {
      const emptyRefreshToken = '';

      mockConfigService.get.mockReturnValue('refresh-secret');
      mockJwtService.verify.mockImplementation(() => {
        throw new Error('Empty token');
      });

      await expect(controller.refresh(emptyRefreshToken)).rejects.toThrow(
        new UnauthorizedException('Refresh token invalid or expired'),
      );
    });

    it('should handle null/undefined values gracefully in login', async () => {
      const loginDto: LoginDto = {
        username: '',
        password: '',
      };

      const error = new Error('Empty credentials');
      mockAuthService.login.mockRejectedValue(error);

      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      await expect(controller.login(loginDto)).rejects.toThrow(error);
      expect(consoleErrorSpy).toHaveBeenCalledWith('AuthController.login error', {
        username: '',
        error: error.message,
      });

      consoleErrorSpy.mockRestore();
    });

    it('should handle very long tokens in refresh', async () => {
      const veryLongToken = 'a'.repeat(1000); // Very long token

      mockConfigService.get.mockReturnValue('refresh-secret');
      mockJwtService.verify.mockImplementation(() => {
        throw new Error('Token too long');
      });

      await expect(controller.refresh(veryLongToken)).rejects.toThrow(
        new UnauthorizedException('Refresh token invalid or expired'),
      );
    });

    it('should handle when authService.login returns partial data', async () => {
      const loginDto: LoginDto = {
        username: 'testuser',
        password: 'password123',
      };

      // Mock service returning only access_token without refresh_token
      const partialResponse = {
        access_token: 'only-access-token',
      };

      mockAuthService.login.mockResolvedValue(partialResponse);
      const consoleSpy = jest.spyOn(console, 'info').mockImplementation();

      const result = await controller.login(loginDto);

      expect(result).toEqual({ access_token: partialResponse.access_token });
      expect(consoleSpy).toHaveBeenCalledWith('AuthController.login', {
        username: loginDto.username,
        token: partialResponse.access_token,
      });

      consoleSpy.mockRestore();
    });
  });

  describe('error handling', () => {
    it('should propagate custom errors from authService.register', async () => {
      const registrationDto: RegistrationDto = {
        company_nm: 'Test Company',
        company_email: 'test@company.com',
        company_phone: '1234567890',
        domain_url: 'https://test.com',
        logo_url: 'https://test.com/logo.png',
        admin_full_nm: 'John Doe',
        admin_email: 'admin@test.com',
        admin_passwd_hash: 'hashedpassword',
      };

      class CustomError extends Error {
        constructor(message: string, public statusCode: number) {
          super(message);
          this.name = 'CustomError';
        }
      }

      const customError = new CustomError('Email already exists', 409);
      mockAuthService.register.mockRejectedValue(customError);

      await expect(controller.register(registrationDto)).rejects.toThrow(customError);
      expect(authService.register).toHaveBeenCalledWith(registrationDto);
    });

    it('should handle JWT service errors in refresh token validation', async () => {
      const refreshToken = 'malformed-token';

      mockConfigService.get.mockReturnValue('refresh-secret');

      // Simulate JwtService throwing a specific JWT error
      const jwtError = new Error('JsonWebTokenError: invalid signature');
      jwtError.name = 'JsonWebTokenError';
      mockJwtService.verify.mockImplementation(() => {
        throw jwtError;
      });

      await expect(controller.refresh(refreshToken)).rejects.toThrow(
        new UnauthorizedException('Refresh token invalid or expired'),
      );

      expect(jwtService.verify).toHaveBeenCalledWith(refreshToken, {
        secret: 'refresh-secret',
      });
    });
  });

  describe('performance and reliability', () => {
    it('should handle concurrent login requests', async () => {
      const loginDto1: LoginDto = { username: 'user1', password: 'pass1' };
      const loginDto2: LoginDto = { username: 'user2', password: 'pass2' };

      const response1 = { access_token: 'token1', refresh_token: 'refresh1' };
      const response2 = { access_token: 'token2', refresh_token: 'refresh2' };

      mockAuthService.login
        .mockResolvedValueOnce(response1)
        .mockResolvedValueOnce(response2);

      const consoleSpy = jest.spyOn(console, 'info').mockImplementation();

      const [result1, result2] = await Promise.all([
        controller.login(loginDto1),
        controller.login(loginDto2),
      ]);

      expect(result1).toEqual({ access_token: response1.access_token });
      expect(result2).toEqual({ access_token: response2.access_token });
      expect(authService.login).toHaveBeenCalledTimes(2);

      consoleSpy.mockRestore();
    });

    it('should maintain isolated state between test runs', () => {
      // This test ensures our mocks are properly reset
      expect(mockAuthService.register).not.toHaveBeenCalled();
      expect(mockAuthService.login).not.toHaveBeenCalled();
      expect(mockJwtService.sign).not.toHaveBeenCalled();
      expect(mockJwtService.verify).not.toHaveBeenCalled();
      expect(mockConfigService.get).not.toHaveBeenCalled();
    });
  });
});
