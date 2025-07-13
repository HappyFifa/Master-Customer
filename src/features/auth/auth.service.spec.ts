import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';
import { RegisterUseCase } from './domain/usecase/AuthRegisterUsecase';
import { LoginUseCase } from './domain/usecase/AuthLoginUsecase';
import { CompanyEntity, UserEntity } from './domain/entity/UserEntity';
import { RegistrationDto } from './presentation/dto/RegistrationDto';

describe('AuthService', () => {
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

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('register', () => {
    it('should register a company successfully', async () => {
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

      const expectedCompanyEntity = new CompanyEntity(
        registrationDto.company_nm,
        registrationDto.company_email,
        registrationDto.company_phone,
        registrationDto.domain_url,
        registrationDto.logo_url,
        registrationDto.admin_full_nm,
        registrationDto.admin_email,
        registrationDto.admin_passwd_hash,
        registrationDto.admin_phone,
        registrationDto.trial_days,
      );

      const expectedResponse = {
        id: '1',
        message: 'Company registered successfully',
      };

      mockRegisterUseCase.execute.mockResolvedValue(expectedResponse);

      const result = await service.register(registrationDto);

      expect(registerUseCase.execute).toHaveBeenCalledWith(
        expect.objectContaining({
          company_nm: expectedCompanyEntity.company_nm,
          company_email: expectedCompanyEntity.company_email,
          company_phone: expectedCompanyEntity.company_phone,
          domain_url: expectedCompanyEntity.domain_url,
          logo_url: expectedCompanyEntity.logo_url,
          admin_full_nm: expectedCompanyEntity.admin_full_nm,
          admin_email: expectedCompanyEntity.admin_email,
          admin_passwd_hash: expectedCompanyEntity.admin_passwd_hash,
          admin_phone: expectedCompanyEntity.admin_phone,
          trial_days: expectedCompanyEntity.trial_days,
        }),
      );
      expect(result).toEqual(expectedResponse);
    });

    it('should handle registration errors and log them', async () => {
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

      const error = new Error('Registration failed');
      mockRegisterUseCase.execute.mockRejectedValue(error);

      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      await expect(service.register(registrationDto)).rejects.toThrow(error);

      expect(consoleErrorSpy).toHaveBeenCalledWith('AuthService.register error:', error);
      expect(registerUseCase.execute).toHaveBeenCalled();

      consoleErrorSpy.mockRestore();
    });

    it('should create CompanyEntity with correct properties', async () => {
      const registrationDto: RegistrationDto = {
        company_nm: 'TestCorp',
        company_email: 'contact@testcorp.com',
        company_phone: '555-0123',
        domain_url: 'https://testcorp.com',
        logo_url: 'https://testcorp.com/logo.png',
        admin_full_nm: 'Jane Smith',
        admin_email: 'jane@testcorp.com',
        admin_passwd_hash: 'hashed123',
        admin_phone: '555-0124',
        trial_days: 45,
      };

      mockRegisterUseCase.execute.mockResolvedValue({ id: 'test-id' });

      await service.register(registrationDto);

      expect(registerUseCase.execute).toHaveBeenCalledWith(
        expect.objectContaining({
          company_nm: 'TestCorp',
          company_email: 'contact@testcorp.com',
          company_phone: '555-0123',
          domain_url: 'https://testcorp.com',
          logo_url: 'https://testcorp.com/logo.png',
          admin_full_nm: 'Jane Smith',
          admin_email: 'jane@testcorp.com',
          admin_passwd_hash: 'hashed123',
          admin_phone: '555-0124',
          trial_days: 45,
        }),
      );
    });
  });

  describe('login', () => {
    it('should login user and return tokens successfully', async () => {
      const email = 'test@example.com';
      const password = 'password123';

      const mockUser = new UserEntity(
        'user-id-123',
        'testuser',
        'hashedpassword',
        'admin',
        email,
      );

      const mockAccessToken = 'mock-access-token';
      const mockRefreshToken = 'mock-refresh-token';

      mockLoginUseCase.execute.mockResolvedValue(mockUser);
      mockJwtService.sign
        .mockReturnValueOnce(mockAccessToken)
        .mockReturnValueOnce(mockRefreshToken);

      mockConfigService.get
        .mockReturnValueOnce('refresh-secret')
        .mockReturnValueOnce('7d');

      const result = await service.login(email, password);

      expect(loginUseCase.execute).toHaveBeenCalledWith(email, password);
      expect(jwtService.sign).toHaveBeenCalledTimes(2);
      
      // Check first call (access token)
      expect(jwtService.sign).toHaveBeenNthCalledWith(1, {
        sub: mockUser.id,
        email: mockUser.email,
        role: mockUser.role,
      });

      // Check second call (refresh token)
      expect(jwtService.sign).toHaveBeenNthCalledWith(2, {
        sub: mockUser.id,
        email: mockUser.email,
        role: mockUser.role,
      }, {
        secret: 'refresh-secret',
        expiresIn: '7d',
      });

      expect(result).toEqual({
        access_token: mockAccessToken,
        refresh_token: mockRefreshToken,
      });
    });

    it('should handle login errors', async () => {
      const email = 'test@example.com';
      const password = 'wrongpassword';

      const error = new Error('Invalid credentials');
      mockLoginUseCase.execute.mockRejectedValue(error);

      await expect(service.login(email, password)).rejects.toThrow(error);
      expect(loginUseCase.execute).toHaveBeenCalledWith(email, password);
      expect(jwtService.sign).not.toHaveBeenCalled();
    });

    it('should handle refresh token expiry configuration with quotes', async () => {
      const email = 'test@example.com';
      const password = 'password123';

      const mockUser = new UserEntity(
        'user-id-123',
        'testuser',
        'hashedpassword',
        'admin',
        email,
      );

      mockLoginUseCase.execute.mockResolvedValue(mockUser);
      mockJwtService.sign.mockReturnValue('mock-token');

      // Test with quoted expiry time
      mockConfigService.get
        .mockReturnValueOnce('refresh-secret')
        .mockReturnValueOnce('"30d"'); // Quoted value

      await service.login(email, password);

      expect(jwtService.sign).toHaveBeenNthCalledWith(2, 
        expect.any(Object),
        expect.objectContaining({
          expiresIn: '30d', // Should remove quotes
        })
      );
    });

    it('should use default expiry when config is not available', async () => {
      const email = 'test@example.com';
      const password = 'password123';

      const mockUser = new UserEntity(
        'user-id-123',
        'testuser',
        'hashedpassword',
        'admin',
        email,
      );

      mockLoginUseCase.execute.mockResolvedValue(mockUser);
      mockJwtService.sign.mockReturnValue('mock-token');

      mockConfigService.get
        .mockReturnValueOnce('refresh-secret')
        .mockReturnValueOnce(undefined); // No expiry config

      await service.login(email, password);

      expect(jwtService.sign).toHaveBeenNthCalledWith(2, 
        expect.any(Object),
        expect.objectContaining({
          expiresIn: '15m', // Default value
        })
      );
    });

    it('should handle different user roles', async () => {
      const testCases = [
        { role: 'admin' as const, email: 'admin@test.com' },
        { role: 'staff' as const, email: 'staff@test.com' },
        { role: 'viewer' as const, email: 'viewer@test.com' },
      ];

      for (const testCase of testCases) {
        const mockUser = new UserEntity(
          'user-id',
          'testuser',
          'hashedpassword',
          testCase.role,
          testCase.email,
        );

        mockLoginUseCase.execute.mockResolvedValue(mockUser);
        mockJwtService.sign.mockReturnValue('mock-token');
        mockConfigService.get.mockReturnValue('config-value');

        await service.login(testCase.email, 'password');

        expect(jwtService.sign).toHaveBeenCalledWith(
          expect.objectContaining({
            role: testCase.role,
          })
        );

        jest.clearAllMocks();
      }
    });
  });

  describe('integration scenarios', () => {
    it('should maintain proper dependency injection', () => {
      expect(service).toBeDefined();
      expect(registerUseCase).toBeDefined();
      expect(loginUseCase).toBeDefined();
      expect(jwtService).toBeDefined();
      expect(configService).toBeDefined();
    });

    it('should handle consecutive operations', async () => {
      // Registration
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

      mockRegisterUseCase.execute.mockResolvedValue({ id: 'registered-id' });

      // Login
      const mockUser = new UserEntity(
        'user-id',
        'testuser',
        'hashedpassword',
        'admin',
        'admin@test.com',
      );

      mockLoginUseCase.execute.mockResolvedValue(mockUser);
      mockJwtService.sign.mockReturnValue('mock-token');
      mockConfigService.get.mockReturnValue('config-value');

      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      // Execute registration
      const regResult = await service.register(registrationDto);
      expect(regResult).toEqual({ id: 'registered-id' });

      // Execute login
      const loginResult = await service.login('admin@test.com', 'password');
      expect(loginResult).toHaveProperty('access_token');
      expect(loginResult).toHaveProperty('refresh_token');

      consoleErrorSpy.mockRestore();
    });
  });

  describe('error edge cases', () => {
    it('should handle null/undefined user in login', async () => {
      mockLoginUseCase.execute.mockResolvedValue(null);

      await expect(service.login('test@example.com', 'password')).rejects.toThrow();
    });

    it('should handle JWT service failures', async () => {
      const mockUser = new UserEntity(
        'user-id',
        'testuser',
        'hashedpassword',
        'admin',
        'test@example.com',
      );

      mockLoginUseCase.execute.mockResolvedValue(mockUser);
      mockJwtService.sign.mockImplementation(() => {
        throw new Error('JWT signing failed');
      });

      await expect(service.login('test@example.com', 'password')).rejects.toThrow('JWT signing failed');
    });

    it('should handle config service failures', async () => {
      const mockUser = new UserEntity(
        'user-id',
        'testuser',
        'hashedpassword',
        'admin',
        'test@example.com',
      );

      mockLoginUseCase.execute.mockResolvedValue(mockUser);
      mockJwtService.sign.mockReturnValue('mock-token');
      mockConfigService.get.mockImplementation(() => {
        throw new Error('Config service failed');
      });

      await expect(service.login('test@example.com', 'password')).rejects.toThrow('Config service failed');
    });
  });
});
