// Simple integration test without NestJS module complexity
// This is to verify that the mock issue is not due to NestJS injection

import { AuthService } from './auth.service';
import { RegisterUseCase } from './domain/usecase/AuthRegisterUsecase';
import { UserRepository } from './domain/repository/UserRepository';
import { UserDatasource } from './data/datasource/UserDatasource';
import { PrismaService } from '../../core/services/prisma.service';
import { JwtService } from '@nestjs/jwt';

describe('Simple Auth Integration Test', () => {
  let authService: AuthService;
  let mockPrismaService: jest.Mocked<PrismaService>;

  beforeEach(() => {
    // Create a real mock with all required methods
    mockPrismaService = {
      $executeRawUnsafe: jest.fn().mockResolvedValue([{
        company_id: 'test_company_123',
        user_id: 'test_user_123'
      }]),
      $queryRawUnsafe: jest.fn().mockResolvedValue([]),
      $transaction: jest.fn(),
      company: {
        create: jest.fn(),
        findUnique: jest.fn(),
        findFirst: jest.fn(),
      },
      user: {
        create: jest.fn(),
        findUnique: jest.fn(),
        findFirst: jest.fn(),
      },
    } as any;

    // Create datasource with mock
    const userDatasource = new UserDatasource(mockPrismaService);
    
    // Create repository with datasource
    const userRepository = new UserRepository(userDatasource);
    
    // Create use case with repository
    const registerUseCase = new RegisterUseCase(userRepository);
    
    // Create mock JWT service
    const mockJwtService = {
      sign: jest.fn().mockReturnValue('mock_token'),
      verify: jest.fn(),
    } as any;
    
    // Create mock config service
    const mockConfigService = {
      get: jest.fn().mockReturnValue('test-secret'),
    } as any;
    
    // Create mock login use case
    const mockLoginUseCase = {} as any;
    
    // Create auth service with use case
    authService = new AuthService(registerUseCase, mockLoginUseCase, mockJwtService, mockConfigService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should successfully register with mocked PrismaService', async () => {
    const registrationDto = {
      company_nm: 'Test Company',
      company_email: 'test@company.com',
      company_phone: '+1234567890',
      domain_url: 'https://test.com',
      logo_url: 'https://test.com/logo.png',
      admin_full_nm: 'Test Admin',
      admin_email: 'admin@test.com',
      admin_passwd_hash: 'hashedpassword',
      admin_phone: '+0987654321',
      trial_days: 30,
    };

    const result = await authService.register(registrationDto);

    expect(mockPrismaService.$executeRawUnsafe).toHaveBeenCalled();
    expect(result).toBeDefined();
    expect(result.company_nm).toBe(registrationDto.company_nm);
    expect(result.admin_email).toBe(registrationDto.admin_email);
    expect(result.company_id).toBe('test_company_123');
    expect(result.admin_id).toBe('test_user_123');
  });
});
