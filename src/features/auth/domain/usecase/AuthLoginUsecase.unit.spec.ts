import { Test, TestingModule } from '@nestjs/testing';
import { UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { LoginUseCase } from './AuthLoginUsecase';
import { IUserRepository } from '../repository/IUserRepository';
import { UserEntity } from '../entity/UserEntity';

// Mock bcrypt
jest.mock('bcrypt');
const mockBcrypt = bcrypt as jest.Mocked<typeof bcrypt>;

describe('LoginUseCase - Unit Tests', () => {
  let useCase: LoginUseCase;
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
        LoginUseCase,
        {
          provide: 'IUserRepository',
          useValue: mockUserRepository,
        },
      ],
    }).compile();

    useCase = module.get<LoginUseCase>(LoginUseCase);
    userRepository = module.get<IUserRepository>('IUserRepository');

    // Reset mocks
    jest.clearAllMocks();
  });

  describe('execute', () => {
    const validEmail = 'admin@testcompany.com';
    const validPassword = 'password123';
    const hashedPassword = 'hashedpassword123';

    const mockUser = new UserEntity(
      'user-123',
      'admin@testcompany.com',
      hashedPassword,
      'admin',
      'admin@testcompany.com'
    );

    // Positive Test Cases
    describe('Positive Cases', () => {
      it('should login successfully with valid credentials', async () => {
        mockUserRepository.findByUsername.mockResolvedValue(mockUser);
        mockBcrypt.compare.mockResolvedValue(true as never);

        const result = await useCase.execute(validEmail, validPassword);

        expect(userRepository.findByUsername).toHaveBeenCalledWith(validEmail);
        expect(bcrypt.compare).toHaveBeenCalledWith(validPassword, hashedPassword);
        expect(result).toEqual(mockUser);
      });

      it('should handle different user roles', async () => {
        const staffUser = new UserEntity(
          'user-456',
          'staff@testcompany.com',
          hashedPassword,
          'staff',
          'staff@testcompany.com'
        );

        mockUserRepository.findByUsername.mockResolvedValue(staffUser);
        mockBcrypt.compare.mockResolvedValue(true as never);

        const result = await useCase.execute('staff@testcompany.com', validPassword);

        expect(userRepository.findByUsername).toHaveBeenCalledWith('staff@testcompany.com');
        expect(bcrypt.compare).toHaveBeenCalledWith(validPassword, hashedPassword);
        expect(result).toEqual(staffUser);
      });

      it('should handle viewer role', async () => {
        const viewerUser = new UserEntity(
          'user-789',
          'viewer@testcompany.com',
          hashedPassword,
          'viewer',
          'viewer@testcompany.com'
        );

        mockUserRepository.findByUsername.mockResolvedValue(viewerUser);
        mockBcrypt.compare.mockResolvedValue(true as never);

        const result = await useCase.execute('viewer@testcompany.com', validPassword);

        expect(userRepository.findByUsername).toHaveBeenCalledWith('viewer@testcompany.com');
        expect(bcrypt.compare).toHaveBeenCalledWith(validPassword, hashedPassword);
        expect(result).toEqual(viewerUser);
      });

      it('should handle complex passwords', async () => {
        const complexPassword = 'C0mpl3x!P@ssw0rd#2024';
        const complexHashedPassword = 'complex-hashed-password';

        const userWithComplexPassword = new UserEntity(
          'user-123',
          'admin@testcompany.com',
          complexHashedPassword,
          'admin',
          'admin@testcompany.com'
        );

        mockUserRepository.findByUsername.mockResolvedValue(userWithComplexPassword);
        mockBcrypt.compare.mockResolvedValue(true as never);

        const result = await useCase.execute(validEmail, complexPassword);

        expect(userRepository.findByUsername).toHaveBeenCalledWith(validEmail);
        expect(bcrypt.compare).toHaveBeenCalledWith(complexPassword, complexHashedPassword);
        expect(result).toEqual(userWithComplexPassword);
      });

      it('should handle email with special characters', async () => {
        const specialEmail = 'admin+test@test-company.co.uk';
        const userWithSpecialEmail = new UserEntity(
          'user-123',
          specialEmail,
          hashedPassword,
          'admin',
          specialEmail
        );

        mockUserRepository.findByUsername.mockResolvedValue(userWithSpecialEmail);
        mockBcrypt.compare.mockResolvedValue(true as never);

        const result = await useCase.execute(specialEmail, validPassword);

        expect(userRepository.findByUsername).toHaveBeenCalledWith(specialEmail);
        expect(bcrypt.compare).toHaveBeenCalledWith(validPassword, hashedPassword);
        expect(result).toEqual(userWithSpecialEmail);
      });
    });

    // Negative Test Cases
    describe('Negative Cases', () => {
      it('should throw UnauthorizedException when user not found', async () => {
        mockUserRepository.findByUsername.mockResolvedValue(null);

        await expect(useCase.execute(validEmail, validPassword)).rejects.toThrow(
          UnauthorizedException
        );
        expect(userRepository.findByUsername).toHaveBeenCalledWith(validEmail);
        expect(bcrypt.compare).not.toHaveBeenCalled();
      });

      it('should throw UnauthorizedException when password is incorrect', async () => {
        mockUserRepository.findByUsername.mockResolvedValue(mockUser);
        mockBcrypt.compare.mockResolvedValue(false as never);

        await expect(useCase.execute(validEmail, 'wrongpassword')).rejects.toThrow(
          UnauthorizedException
        );
        expect(userRepository.findByUsername).toHaveBeenCalledWith(validEmail);
        expect(bcrypt.compare).toHaveBeenCalledWith('wrongpassword', hashedPassword);
      });

      it('should throw UnauthorizedException for non-existent user', async () => {
        mockUserRepository.findByUsername.mockResolvedValue(null);

        await expect(useCase.execute('nonexistent@example.com', validPassword)).rejects.toThrow(
          UnauthorizedException
        );
        expect(userRepository.findByUsername).toHaveBeenCalledWith('nonexistent@example.com');
        expect(bcrypt.compare).not.toHaveBeenCalled();
      });

      it('should handle database errors gracefully', async () => {
        const dbError = new Error('Database connection failed');
        mockUserRepository.findByUsername.mockRejectedValue(dbError);

        await expect(useCase.execute(validEmail, validPassword)).rejects.toThrow(
          'Database connection failed'
        );
        expect(userRepository.findByUsername).toHaveBeenCalledWith(validEmail);
        expect(bcrypt.compare).not.toHaveBeenCalled();
      });

      it('should handle bcrypt errors', async () => {
        mockUserRepository.findByUsername.mockResolvedValue(mockUser);
        mockBcrypt.compare.mockRejectedValue(new Error('Bcrypt error') as never);

        await expect(useCase.execute(validEmail, validPassword)).rejects.toThrow(
          'Bcrypt error'
        );
        expect(userRepository.findByUsername).toHaveBeenCalledWith(validEmail);
        expect(bcrypt.compare).toHaveBeenCalledWith(validPassword, hashedPassword);
      });
    });

    // Edge Cases
    describe('Edge Cases', () => {
      it('should handle empty email', async () => {
        mockUserRepository.findByUsername.mockResolvedValue(null);

        await expect(useCase.execute('', validPassword)).rejects.toThrow(
          UnauthorizedException
        );
        expect(userRepository.findByUsername).toHaveBeenCalledWith('');
        expect(bcrypt.compare).not.toHaveBeenCalled();
      });

      it('should handle empty password', async () => {
        mockUserRepository.findByUsername.mockResolvedValue(mockUser);
        mockBcrypt.compare.mockResolvedValue(false as never);

        await expect(useCase.execute(validEmail, '')).rejects.toThrow(
          UnauthorizedException
        );
        expect(userRepository.findByUsername).toHaveBeenCalledWith(validEmail);
        expect(bcrypt.compare).toHaveBeenCalledWith('', hashedPassword);
      });

      it('should handle whitespace in email', async () => {
        const emailWithWhitespace = '  admin@testcompany.com  ';
        mockUserRepository.findByUsername.mockResolvedValue(null);

        await expect(useCase.execute(emailWithWhitespace, validPassword)).rejects.toThrow(
          UnauthorizedException
        );
        expect(userRepository.findByUsername).toHaveBeenCalledWith(emailWithWhitespace);
        expect(bcrypt.compare).not.toHaveBeenCalled();
      });

      it('should handle null user from repository', async () => {
        mockUserRepository.findByUsername.mockResolvedValue(null);

        await expect(useCase.execute(validEmail, validPassword)).rejects.toThrow(
          UnauthorizedException
        );
        expect(userRepository.findByUsername).toHaveBeenCalledWith(validEmail);
        expect(bcrypt.compare).not.toHaveBeenCalled();
      });

      it('should handle undefined user from repository', async () => {
        mockUserRepository.findByUsername.mockResolvedValue(undefined);

        await expect(useCase.execute(validEmail, validPassword)).rejects.toThrow(
          UnauthorizedException
        );
        expect(userRepository.findByUsername).toHaveBeenCalledWith(validEmail);
        expect(bcrypt.compare).not.toHaveBeenCalled();
      });

      it('should handle very long password', async () => {
        const longPassword = 'a'.repeat(1000);
        mockUserRepository.findByUsername.mockResolvedValue(mockUser);
        mockBcrypt.compare.mockResolvedValue(true as never);

        const result = await useCase.execute(validEmail, longPassword);

        expect(userRepository.findByUsername).toHaveBeenCalledWith(validEmail);
        expect(bcrypt.compare).toHaveBeenCalledWith(longPassword, hashedPassword);
        expect(result).toEqual(mockUser);
      });

      it('should handle very long email', async () => {
        const longEmail = 'a'.repeat(100) + '@testcompany.com';
        mockUserRepository.findByUsername.mockResolvedValue(null);

        await expect(useCase.execute(longEmail, validPassword)).rejects.toThrow(
          UnauthorizedException
        );
        expect(userRepository.findByUsername).toHaveBeenCalledWith(longEmail);
        expect(bcrypt.compare).not.toHaveBeenCalled();
      });

      it('should handle special characters in password', async () => {
        const specialPassword = '!@#$%^&*()_+-=[]{}|;:,.<>?';
        mockUserRepository.findByUsername.mockResolvedValue(mockUser);
        mockBcrypt.compare.mockResolvedValue(true as never);

        const result = await useCase.execute(validEmail, specialPassword);

        expect(userRepository.findByUsername).toHaveBeenCalledWith(validEmail);
        expect(bcrypt.compare).toHaveBeenCalledWith(specialPassword, hashedPassword);
        expect(result).toEqual(mockUser);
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
