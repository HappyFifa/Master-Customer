import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { RegisterUseCase } from './AuthRegisterUsecase';
import { IUserRepository } from '../repository/IUserRepository';
import { CompanyEntity, UserEntity } from '../entity/UserEntity';

// Mock bcrypt
jest.mock('bcrypt');
const mockedBcrypt = jest.mocked(bcrypt);

describe('RegisterUseCase', () => {
  let useCase: RegisterUseCase;
  let repository: IUserRepository;

  const mockRepository = {
    findByUsername: jest.fn(),
    findByCompanyEmail: jest.fn(),
    findByUserEmail: jest.fn(),
    create: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RegisterUseCase,
        {
          provide: 'IUserRepository',
          useValue: mockRepository,
        },
      ],
    }).compile();

    useCase = module.get<RegisterUseCase>(RegisterUseCase);
    repository = module.get<IUserRepository>('IUserRepository');
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(useCase).toBeDefined();
  });

  describe('execute', () => {
    it('should register a new company successfully', async () => {
      const companyEntity = new CompanyEntity(
        'Test Company',
        'test@company.com',
        '1234567890',
        'https://test.com',
        'https://test.com/logo.png',
        'John Doe',
        'admin@test.com',
        'plainpassword',
        '0987654321',
        45,
      );

      const hashedPassword = 'hashedpassword123';
      const expectedCreatedCompany = new CompanyEntity(
        'Test Company',
        'test@company.com',
        '1234567890',
        'https://test.com',
        'https://test.com/logo.png',
        'John Doe',
        'admin@test.com',
        hashedPassword,
        '0987654321',
        30, // Should be set to 30 by default
      );

      // Mock repository methods
      mockRepository.findByUserEmail.mockResolvedValue(false); // No existing user email
      mockRepository.findByCompanyEmail.mockResolvedValue(null); // No existing company
      mockRepository.create.mockResolvedValue(expectedCreatedCompany);

      // Mock bcrypt
      mockedBcrypt.hash.mockResolvedValue(hashedPassword as never);

      const result = await useCase.execute(companyEntity);

      expect(repository.findByUserEmail).toHaveBeenCalledWith('admin@test.com');
      expect(repository.findByCompanyEmail).toHaveBeenCalledWith('test@company.com');
      expect(bcrypt.hash).toHaveBeenCalledWith('plainpassword', 10);
      expect(repository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          company_nm: 'Test Company',
          company_email: 'test@company.com',
          company_phone: '1234567890',
          domain_url: 'https://test.com',
          logo_url: 'https://test.com/logo.png',
          admin_full_nm: 'John Doe',
          admin_email: 'admin@test.com',
          admin_passwd_hash: hashedPassword,
          admin_phone: '0987654321',
          trial_days: 30, // Should be set to 30 regardless of input
        }),
      );
      expect(result).toEqual(expectedCreatedCompany);
    });

    it('should throw ConflictException when username already exists', async () => {
      const companyEntity = new CompanyEntity(
        'Test Company',
        'test@company.com',
        '1234567890',
        'https://test.com',
        'https://test.com/logo.png',
        'John Doe',
        'admin@test.com', // Same email as existing user
        'plainpassword',
      );

      mockRepository.findByUserEmail.mockResolvedValue(true); // Email already exists
      mockRepository.findByCompanyEmail.mockResolvedValue(null);

      await expect(useCase.execute(companyEntity)).rejects.toThrow(
        new ConflictException('Admin email already exists'),
      );

      expect(repository.findByUserEmail).toHaveBeenCalledWith('admin@test.com');
      expect(bcrypt.hash).not.toHaveBeenCalled();
      expect(repository.create).not.toHaveBeenCalled();
    });

    it('should hash password with salt rounds of 10', async () => {
      const companyEntity = new CompanyEntity(
        'Test Company',
        'test@company.com',
        '1234567890',
        'https://test.com',
        'https://test.com/logo.png',
        'John Doe',
        'admin@test.com',
        'plainpassword123',
      );

      mockRepository.findByUserEmail.mockResolvedValue(false); // No existing user email
      mockRepository.findByCompanyEmail.mockResolvedValue(null);
      mockRepository.create.mockResolvedValue(companyEntity);
      mockedBcrypt.hash.mockResolvedValue('hashedpassword' as never);

      await useCase.execute(companyEntity);

      expect(bcrypt.hash).toHaveBeenCalledWith('plainpassword123', 10);
    });

    it('should set trial_days to 30 regardless of input', async () => {
      const companyEntity = new CompanyEntity(
        'Test Company',
        'test@company.com',
        '1234567890',
        'https://test.com',
        'https://test.com/logo.png',
        'John Doe',
        'admin@test.com',
        'plainpassword',
        '0987654321',
        99, // Input value that should be overridden
      );

      mockRepository.findByUserEmail.mockResolvedValue(false); // No existing user email
      mockRepository.findByCompanyEmail.mockResolvedValue(null);
      mockRepository.create.mockResolvedValue(companyEntity);
      mockedBcrypt.hash.mockResolvedValue('hashedpassword' as never);

      await useCase.execute(companyEntity);

      expect(repository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          trial_days: 30, // Should be 30, not 99
        }),
      );
    });

    it('should handle empty company_email by setting it to empty string', async () => {
      const companyEntity = new CompanyEntity(
        'Test Company',
        undefined as any, // Simulate undefined company_email
        '1234567890',
        'https://test.com',
        'https://test.com/logo.png',
        'John Doe',
        'admin@test.com',
        'plainpassword',
      );

      mockRepository.findByUserEmail.mockResolvedValue(false); // No existing user email
      mockRepository.findByCompanyEmail.mockResolvedValue(null);
      mockRepository.create.mockResolvedValue(companyEntity);
      mockedBcrypt.hash.mockResolvedValue('hashedpassword' as never);

      await useCase.execute(companyEntity);

      expect(repository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          company_email: '', // Should default to empty string
        }),
      );
    });

    it('should handle missing optional fields', async () => {
      const companyEntity = new CompanyEntity(
        'Test Company',
        'test@company.com',
        '1234567890',
        'https://test.com',
        'https://test.com/logo.png',
        'John Doe',
        'admin@test.com',
        'plainpassword',
        // admin_phone is undefined
        // trial_days is undefined
      );

      mockRepository.findByUserEmail.mockResolvedValue(false); // No existing user email
      mockRepository.findByCompanyEmail.mockResolvedValue(null);
      mockRepository.create.mockResolvedValue(companyEntity);
      mockedBcrypt.hash.mockResolvedValue('hashedpassword' as never);

      await useCase.execute(companyEntity);

      expect(repository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          admin_phone: undefined,
          trial_days: 30, // Should still default to 30
        }),
      );
    });

    it('should handle repository creation errors', async () => {
      const companyEntity = new CompanyEntity(
        'Test Company',
        'test@company.com',
        '1234567890',
        'https://test.com',
        'https://test.com/logo.png',
        'John Doe',
        'admin@test.com',
        'plainpassword',
      );

      mockRepository.findByUserEmail.mockResolvedValue(false); // No existing user email
      mockRepository.findByCompanyEmail.mockResolvedValue(null);
      mockedBcrypt.hash.mockResolvedValue('hashedpassword' as never);

      const repositoryError = new Error('Database connection failed');
      mockRepository.create.mockRejectedValue(repositoryError);

      await expect(useCase.execute(companyEntity)).rejects.toThrow(repositoryError);

      expect(repository.findByUserEmail).toHaveBeenCalled();
      expect(bcrypt.hash).toHaveBeenCalled();
      expect(repository.create).toHaveBeenCalled();
    });

    it('should handle bcrypt hashing errors', async () => {
      const companyEntity = new CompanyEntity(
        'Test Company',
        'test@company.com',
        '1234567890',
        'https://test.com',
        'https://test.com/logo.png',
        'John Doe',
        'admin@test.com',
        'plainpassword',
      );

      mockRepository.findByUserEmail.mockResolvedValue(false); // No existing user email
      mockRepository.findByCompanyEmail.mockResolvedValue(null);

      const bcryptError = new Error('Bcrypt hashing failed');
      mockedBcrypt.hash.mockRejectedValue(bcryptError as never);

      await expect(useCase.execute(companyEntity)).rejects.toThrow(bcryptError);

      expect(repository.findByUserEmail).toHaveBeenCalled();
      expect(bcrypt.hash).toHaveBeenCalled();
      expect(repository.create).not.toHaveBeenCalled();
    });

    it('should handle repository findByUserEmail errors', async () => {
      const companyEntity = new CompanyEntity(
        'Test Company',
        'test@company.com',
        '1234567890',
        'https://test.com',
        'https://test.com/logo.png',
        'John Doe',
        'admin@test.com',
        'plainpassword',
      );

      const findError = new Error('Database query failed');
      mockRepository.findByUserEmail.mockRejectedValue(findError);

      await expect(useCase.execute(companyEntity)).rejects.toThrow(findError);

      expect(repository.findByUserEmail).toHaveBeenCalled();
      expect(bcrypt.hash).not.toHaveBeenCalled();
      expect(repository.create).not.toHaveBeenCalled();
    });
  });

  describe('edge cases', () => {
    it('should handle very long passwords', async () => {
      const longPassword = 'a'.repeat(1000);
      const companyEntity = new CompanyEntity(
        'Test Company',
        'test@company.com',
        '1234567890',
        'https://test.com',
        'https://test.com/logo.png',
        'John Doe',
        'admin@test.com',
        longPassword,
      );

      mockRepository.findByUserEmail.mockResolvedValue(false); // No existing user email
      mockRepository.findByCompanyEmail.mockResolvedValue(null);
      mockRepository.create.mockResolvedValue(companyEntity);
      mockedBcrypt.hash.mockResolvedValue('hashedlongpassword' as never);

      await useCase.execute(companyEntity);

      expect(bcrypt.hash).toHaveBeenCalledWith(longPassword, 10);
    });

    it('should handle special characters in email', async () => {
      const specialEmail = 'admin+test@company-name.co.uk';
      const companyEntity = new CompanyEntity(
        'Test Company',
        'test@company.com',
        '1234567890',
        'https://test.com',
        'https://test.com/logo.png',
        'John Doe',
        specialEmail,
        'plainpassword',
      );

      mockRepository.findByUserEmail.mockResolvedValue(false); // No existing user email
      mockRepository.findByCompanyEmail.mockResolvedValue(null);
      mockRepository.create.mockResolvedValue(companyEntity);
      mockedBcrypt.hash.mockResolvedValue('hashedpassword' as never);

      await useCase.execute(companyEntity);

      expect(repository.findByUserEmail).toHaveBeenCalledWith(specialEmail);
    });

    it('should handle empty password', async () => {
      const companyEntity = new CompanyEntity(
        'Test Company',
        'test@company.com',
        '1234567890',
        'https://test.com',
        'https://test.com/logo.png',
        'John Doe',
        'admin@test.com',
        '', // Empty password
      );

      mockRepository.findByUserEmail.mockResolvedValue(false); // No existing user email
      mockRepository.findByCompanyEmail.mockResolvedValue(null);
      mockRepository.create.mockResolvedValue(companyEntity);
      mockedBcrypt.hash.mockResolvedValue('hashedemptypassword' as never);

      await useCase.execute(companyEntity);

      expect(bcrypt.hash).toHaveBeenCalledWith('', 10);
    });
  });
});
