import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { RegisterUseCase } from './AuthRegisterUsecase';
import { IUserRepository } from '../repository/IUserRepository';
import { CompanyEntity } from '../entity/UserEntity';

// Mock bcrypt
jest.mock('bcrypt');
const mockBcrypt = bcrypt as jest.Mocked<typeof bcrypt>;

describe('RegisterUseCase - Unit Tests', () => {
  let useCase: RegisterUseCase;
  let userRepository: IUserRepository;

  const mockUserRepository = {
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
          useValue: mockUserRepository,
        },
      ],
    }).compile();

    useCase = module.get<RegisterUseCase>(RegisterUseCase);
    userRepository = module.get<IUserRepository>('IUserRepository');

    // Reset mocks
    jest.clearAllMocks();
  });

  describe('execute', () => {
    const validCompanyEntity = new CompanyEntity(
      'Test Company',
      'test@company.com',
      '+1234567890',
      'https://testcompany.com',
      'https://testcompany.com/logo.png',
      'Admin User',
      'admin@testcompany.com',
      'plainpassword123',
      '+0987654321',
      30
    );

    const hashedPassword = 'hashedpassword123';

    // Positive Test Cases
    describe('Positive Cases', () => {
      it('should register a new company successfully', async () => {
        mockUserRepository.findByUserEmail.mockResolvedValue(false);
        mockUserRepository.findByCompanyEmail.mockResolvedValue(null);
        mockBcrypt.hash.mockResolvedValue(hashedPassword as never);

        const expectedResult = {
          ...validCompanyEntity,
          admin_passwd_hash: hashedPassword,
          company_id: 'company-123',
          admin_id: 'admin-123',
        };

        mockUserRepository.create.mockResolvedValue(expectedResult);

        const result = await useCase.execute(validCompanyEntity);

        expect(userRepository.findByUserEmail).toHaveBeenCalledWith(validCompanyEntity.admin_email);
        expect(userRepository.findByCompanyEmail).toHaveBeenCalledWith(validCompanyEntity.company_email);
        expect(bcrypt.hash).toHaveBeenCalledWith(validCompanyEntity.admin_passwd_hash, 10);
        expect(userRepository.create).toHaveBeenCalledWith(
          expect.objectContaining({
            company_nm: validCompanyEntity.company_nm,
            company_email: validCompanyEntity.company_email,
            company_phone: validCompanyEntity.company_phone,
            domain_url: validCompanyEntity.domain_url,
            logo_url: validCompanyEntity.logo_url,
            admin_full_nm: validCompanyEntity.admin_full_nm,
            admin_email: validCompanyEntity.admin_email,
            admin_passwd_hash: hashedPassword,
            admin_phone: validCompanyEntity.admin_phone,
          })
        );
        expect(result).toEqual(expectedResult);
      });

      it('should register with minimal required fields', async () => {
        const minimalCompanyEntity = new CompanyEntity(
          'Test Company',
          'test@company.com',
          '+1234567890',
          'https://testcompany.com',
          'https://testcompany.com/logo.png',
          'Admin User',
          'admin@testcompany.com',
          'plainpassword123'
        );

        mockUserRepository.findByUserEmail.mockResolvedValue(false);
        mockUserRepository.findByCompanyEmail.mockResolvedValue(null);
        mockBcrypt.hash.mockResolvedValue(hashedPassword as never);

        const expectedResult = {
          ...minimalCompanyEntity,
          admin_passwd_hash: hashedPassword,
          company_id: 'company-123',
          admin_id: 'admin-123',
        };

        mockUserRepository.create.mockResolvedValue(expectedResult);

        const result = await useCase.execute(minimalCompanyEntity);

        expect(userRepository.findByUserEmail).toHaveBeenCalledWith(minimalCompanyEntity.admin_email);
        expect(userRepository.findByCompanyEmail).toHaveBeenCalledWith(minimalCompanyEntity.company_email);
        expect(bcrypt.hash).toHaveBeenCalledWith(minimalCompanyEntity.admin_passwd_hash, 10);
        expect(userRepository.create).toHaveBeenCalledWith(
          expect.objectContaining({
            admin_passwd_hash: hashedPassword,
          })
        );
        expect(result).toEqual(expectedResult);
      });

      it('should handle different trial days', async () => {
        const companyWithCustomTrial = new CompanyEntity(
          'Test Company',
          'test@company.com',
          '+1234567890',
          'https://testcompany.com',
          'https://testcompany.com/logo.png',
          'Admin User',
          'admin@testcompany.com',
          'plainpassword123',
          '+0987654321',
          90
        );

        mockUserRepository.findByUserEmail.mockResolvedValue(false);
        mockUserRepository.findByCompanyEmail.mockResolvedValue(null);
        mockBcrypt.hash.mockResolvedValue(hashedPassword as never);

        const expectedResult = {
          ...companyWithCustomTrial,
          admin_passwd_hash: hashedPassword,
          company_id: 'company-123',
          admin_id: 'admin-123',
        };

        mockUserRepository.create.mockResolvedValue(expectedResult);

        const result = await useCase.execute(companyWithCustomTrial);

        expect(userRepository.create).toHaveBeenCalledWith(
          expect.objectContaining({
            trial_days: 30, // Note: The code hardcodes trial_days to 30
          })
        );
        expect(result).toEqual(expectedResult);
      });

      it('should handle complex passwords', async () => {
        const complexPassword = 'C0mpl3x!P@ssw0rd#2024';
        const complexHashedPassword = 'complex-hashed-password';

        const companyWithComplexPassword = new CompanyEntity(
          'Test Company',
          'test@company.com',
          '+1234567890',
          'https://testcompany.com',
          'https://testcompany.com/logo.png',
          'Admin User',
          'admin@testcompany.com',
          complexPassword,
          '+0987654321',
          30
        );

        mockUserRepository.findByUserEmail.mockResolvedValue(false);
        mockUserRepository.findByCompanyEmail.mockResolvedValue(null);
        mockBcrypt.hash.mockResolvedValue(complexHashedPassword as never);

        const expectedResult = {
          ...companyWithComplexPassword,
          admin_passwd_hash: complexHashedPassword,
          company_id: 'company-123',
          admin_id: 'admin-123',
        };

        mockUserRepository.create.mockResolvedValue(expectedResult);

        const result = await useCase.execute(companyWithComplexPassword);

        expect(bcrypt.hash).toHaveBeenCalledWith(complexPassword, 10);
        expect(userRepository.create).toHaveBeenCalledWith(
          expect.objectContaining({
            admin_passwd_hash: complexHashedPassword,
          })
        );
        expect(result).toEqual(expectedResult);
      });

      it('should handle empty company email fallback', async () => {
        const companyWithEmptyEmail = new CompanyEntity(
          'Test Company',
          '', // Empty company email
          '+1234567890',
          'https://testcompany.com',
          'https://testcompany.com/logo.png',
          'Admin User',
          'admin@testcompany.com',
          'plainpassword123',
          '+0987654321',
          30
        );

        mockUserRepository.findByUserEmail.mockResolvedValue(false);
        mockUserRepository.findByCompanyEmail.mockResolvedValue(null);
        mockBcrypt.hash.mockResolvedValue(hashedPassword as never);

        const expectedResult = {
          ...companyWithEmptyEmail,
          company_email: '', // Should handle empty email
          admin_passwd_hash: hashedPassword,
          company_id: 'company-123',
          admin_id: 'admin-123',
        };

        mockUserRepository.create.mockResolvedValue(expectedResult);

        const result = await useCase.execute(companyWithEmptyEmail);

        expect(userRepository.create).toHaveBeenCalledWith(
          expect.objectContaining({
            company_email: '',
          })
        );
        expect(result).toEqual(expectedResult);
      });
    });

    // Negative Test Cases
    describe('Negative Cases', () => {
      it('should throw ConflictException when admin email already exists', async () => {
        mockUserRepository.findByUserEmail.mockResolvedValue(true);

        await expect(useCase.execute(validCompanyEntity)).rejects.toThrow(
          ConflictException
        );
        expect(userRepository.findByUserEmail).toHaveBeenCalledWith(validCompanyEntity.admin_email);
        expect(userRepository.findByCompanyEmail).not.toHaveBeenCalled();
        expect(bcrypt.hash).not.toHaveBeenCalled();
        expect(userRepository.create).not.toHaveBeenCalled();
      });

      it('should throw ConflictException when company email already exists', async () => {
        const existingCompany = new CompanyEntity(
          'Existing Company',
          'test@company.com',
          '+1111111111',
          'https://existing.com',
          'https://existing.com/logo.png',
          'Existing Admin',
          'existing@company.com',
          'hashedpassword',
          '+2222222222',
          30
        );

        mockUserRepository.findByUserEmail.mockResolvedValue(false);
        mockUserRepository.findByCompanyEmail.mockResolvedValue(existingCompany);

        await expect(useCase.execute(validCompanyEntity)).rejects.toThrow(
          ConflictException
        );
        expect(userRepository.findByUserEmail).toHaveBeenCalledWith(validCompanyEntity.admin_email);
        expect(userRepository.findByCompanyEmail).toHaveBeenCalledWith(validCompanyEntity.company_email);
        expect(bcrypt.hash).not.toHaveBeenCalled();
        expect(userRepository.create).not.toHaveBeenCalled();
      });

      it('should handle database errors from findByUserEmail', async () => {
        const dbError = new Error('Database connection failed');
        mockUserRepository.findByUserEmail.mockRejectedValue(dbError);

        await expect(useCase.execute(validCompanyEntity)).rejects.toThrow(
          'Database connection failed'
        );
        expect(userRepository.findByUserEmail).toHaveBeenCalledWith(validCompanyEntity.admin_email);
        expect(userRepository.findByCompanyEmail).not.toHaveBeenCalled();
        expect(bcrypt.hash).not.toHaveBeenCalled();
        expect(userRepository.create).not.toHaveBeenCalled();
      });

      it('should handle database errors from findByCompanyEmail', async () => {
        const dbError = new Error('Database connection failed');
        mockUserRepository.findByUserEmail.mockResolvedValue(false);
        mockUserRepository.findByCompanyEmail.mockRejectedValue(dbError);

        await expect(useCase.execute(validCompanyEntity)).rejects.toThrow(
          'Database connection failed'
        );
        expect(userRepository.findByUserEmail).toHaveBeenCalledWith(validCompanyEntity.admin_email);
        expect(userRepository.findByCompanyEmail).toHaveBeenCalledWith(validCompanyEntity.company_email);
        expect(bcrypt.hash).not.toHaveBeenCalled();
        expect(userRepository.create).not.toHaveBeenCalled();
      });

      it('should handle bcrypt errors', async () => {
        mockUserRepository.findByUserEmail.mockResolvedValue(false);
        mockUserRepository.findByCompanyEmail.mockResolvedValue(null);
        mockBcrypt.hash.mockRejectedValue(new Error('Bcrypt error') as never);

        await expect(useCase.execute(validCompanyEntity)).rejects.toThrow(
          'Bcrypt error'
        );
        expect(userRepository.findByUserEmail).toHaveBeenCalledWith(validCompanyEntity.admin_email);
        expect(userRepository.findByCompanyEmail).toHaveBeenCalledWith(validCompanyEntity.company_email);
        expect(bcrypt.hash).toHaveBeenCalledWith(validCompanyEntity.admin_passwd_hash, 10);
        expect(userRepository.create).not.toHaveBeenCalled();
      });

      it('should handle database errors from create', async () => {
        const dbError = new Error('Database constraint violation');
        mockUserRepository.findByUserEmail.mockResolvedValue(false);
        mockUserRepository.findByCompanyEmail.mockResolvedValue(null);
        mockBcrypt.hash.mockResolvedValue(hashedPassword as never);
        mockUserRepository.create.mockRejectedValue(dbError);

        await expect(useCase.execute(validCompanyEntity)).rejects.toThrow(
          'Database constraint violation'
        );
        expect(userRepository.findByUserEmail).toHaveBeenCalledWith(validCompanyEntity.admin_email);
        expect(userRepository.findByCompanyEmail).toHaveBeenCalledWith(validCompanyEntity.company_email);
        expect(bcrypt.hash).toHaveBeenCalledWith(validCompanyEntity.admin_passwd_hash, 10);
        expect(userRepository.create).toHaveBeenCalled();
      });
    });

    // Edge Cases
    describe('Edge Cases', () => {
      it('should handle empty password', async () => {
        const companyWithEmptyPassword = new CompanyEntity(
          'Test Company',
          'test@company.com',
          '+1234567890',
          'https://testcompany.com',
          'https://testcompany.com/logo.png',
          'Admin User',
          'admin@testcompany.com',
          '', // Empty password
          '+0987654321',
          30
        );

        mockUserRepository.findByUserEmail.mockResolvedValue(false);
        mockUserRepository.findByCompanyEmail.mockResolvedValue(null);
        mockBcrypt.hash.mockResolvedValue(hashedPassword as never);

        const expectedResult = {
          ...companyWithEmptyPassword,
          admin_passwd_hash: hashedPassword,
          company_id: 'company-123',
          admin_id: 'admin-123',
        };

        mockUserRepository.create.mockResolvedValue(expectedResult);

        const result = await useCase.execute(companyWithEmptyPassword);

        expect(bcrypt.hash).toHaveBeenCalledWith('', 10);
        expect(result).toEqual(expectedResult);
      });

      it('should handle undefined optional fields', async () => {
        const companyWithUndefinedOptionals = new CompanyEntity(
          'Test Company',
          'test@company.com',
          '+1234567890',
          'https://testcompany.com',
          'https://testcompany.com/logo.png',
          'Admin User',
          'admin@testcompany.com',
          'plainpassword123',
          undefined, // admin_phone
          undefined  // trial_days
        );

        mockUserRepository.findByUserEmail.mockResolvedValue(false);
        mockUserRepository.findByCompanyEmail.mockResolvedValue(null);
        mockBcrypt.hash.mockResolvedValue(hashedPassword as never);

        const expectedResult = {
          ...companyWithUndefinedOptionals,
          admin_passwd_hash: hashedPassword,
          company_id: 'company-123',
          admin_id: 'admin-123',
        };

        mockUserRepository.create.mockResolvedValue(expectedResult);

        const result = await useCase.execute(companyWithUndefinedOptionals);

        expect(userRepository.create).toHaveBeenCalledWith(
          expect.objectContaining({
            admin_phone: undefined,
            trial_days: 30, // Hardcoded to 30
          })
        );
        expect(result).toEqual(expectedResult);
      });

      it('should handle zero trial days', async () => {
        const companyWithZeroTrial = new CompanyEntity(
          'Test Company',
          'test@company.com',
          '+1234567890',
          'https://testcompany.com',
          'https://testcompany.com/logo.png',
          'Admin User',
          'admin@testcompany.com',
          'plainpassword123',
          '+0987654321',
          0
        );

        mockUserRepository.findByUserEmail.mockResolvedValue(false);
        mockUserRepository.findByCompanyEmail.mockResolvedValue(null);
        mockBcrypt.hash.mockResolvedValue(hashedPassword as never);

        const expectedResult = {
          ...companyWithZeroTrial,
          admin_passwd_hash: hashedPassword,
          company_id: 'company-123',
          admin_id: 'admin-123',
        };

        mockUserRepository.create.mockResolvedValue(expectedResult);

        const result = await useCase.execute(companyWithZeroTrial);

        expect(userRepository.create).toHaveBeenCalledWith(
          expect.objectContaining({
            trial_days: 30, // Hardcoded to 30
          })
        );
        expect(result).toEqual(expectedResult);
      });

      it('should handle very long company name', async () => {
        const longCompanyName = 'A'.repeat(500);
        const companyWithLongName = new CompanyEntity(
          longCompanyName,
          'test@company.com',
          '+1234567890',
          'https://testcompany.com',
          'https://testcompany.com/logo.png',
          'Admin User',
          'admin@testcompany.com',
          'plainpassword123',
          '+0987654321',
          30
        );

        mockUserRepository.findByUserEmail.mockResolvedValue(false);
        mockUserRepository.findByCompanyEmail.mockResolvedValue(null);
        mockBcrypt.hash.mockResolvedValue(hashedPassword as never);

        const expectedResult = {
          ...companyWithLongName,
          admin_passwd_hash: hashedPassword,
          company_id: 'company-123',
          admin_id: 'admin-123',
        };

        mockUserRepository.create.mockResolvedValue(expectedResult);

        const result = await useCase.execute(companyWithLongName);

        expect(userRepository.create).toHaveBeenCalledWith(
          expect.objectContaining({
            company_nm: longCompanyName,
          })
        );
        expect(result).toEqual(expectedResult);
      });

      it('should handle special characters in company data', async () => {
        const companyWithSpecialChars = new CompanyEntity(
          'Test & Company™',
          'test+admin@company.co.uk',
          '+44-123-456-7890',
          'https://test-company.co.uk',
          'https://test-company.co.uk/logo.png',
          'Admin O\'Connor',
          'admin+test@company.co.uk',
          'p@ssw0rd!@#$%',
          '+44-987-654-3210',
          30
        );

        mockUserRepository.findByUserEmail.mockResolvedValue(false);
        mockUserRepository.findByCompanyEmail.mockResolvedValue(null);
        mockBcrypt.hash.mockResolvedValue(hashedPassword as never);

        const expectedResult = {
          ...companyWithSpecialChars,
          admin_passwd_hash: hashedPassword,
          company_id: 'company-123',
          admin_id: 'admin-123',
        };

        mockUserRepository.create.mockResolvedValue(expectedResult);

        const result = await useCase.execute(companyWithSpecialChars);

        expect(userRepository.create).toHaveBeenCalledWith(
          expect.objectContaining({
            company_nm: 'Test & Company™',
            company_email: 'test+admin@company.co.uk',
            admin_full_nm: 'Admin O\'Connor',
            admin_email: 'admin+test@company.co.uk',
          })
        );
        expect(result).toEqual(expectedResult);
      });

      it('should handle very large trial days', async () => {
        const companyWithLargeTrial = new CompanyEntity(
          'Test Company',
          'test@company.com',
          '+1234567890',
          'https://testcompany.com',
          'https://testcompany.com/logo.png',
          'Admin User',
          'admin@testcompany.com',
          'plainpassword123',
          '+0987654321',
          999999
        );

        mockUserRepository.findByUserEmail.mockResolvedValue(false);
        mockUserRepository.findByCompanyEmail.mockResolvedValue(null);
        mockBcrypt.hash.mockResolvedValue(hashedPassword as never);

        const expectedResult = {
          ...companyWithLargeTrial,
          admin_passwd_hash: hashedPassword,
          company_id: 'company-123',
          admin_id: 'admin-123',
        };

        mockUserRepository.create.mockResolvedValue(expectedResult);

        const result = await useCase.execute(companyWithLargeTrial);

        expect(userRepository.create).toHaveBeenCalledWith(
          expect.objectContaining({
            trial_days: 30, // Still hardcoded to 30
          })
        );
        expect(result).toEqual(expectedResult);
      });
    });
  });

  describe('UseCase Initialization', () => {
    it('should be defined', () => {
      expect(useCase).toBeDefined();
    });

    it('should have userRepository injected', () => {
      expect(userRepository).toBeDefined();
    });
  });
});
