import { Test, TestingModule } from '@nestjs/testing';
import { UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { LoginUseCase } from './AuthLoginUsecase';
import { IUserRepository } from '../repository/IUserRepository';
import { UserEntity } from '../entity/UserEntity';

// Mock bcrypt
jest.mock('bcrypt');
const mockedBcrypt = jest.mocked(bcrypt);

describe('LoginUseCase', () => {
  let useCase: LoginUseCase;
  let repository: IUserRepository;

  const mockRepository = {
    findByUsername: jest.fn(),
    create: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LoginUseCase,
        {
          provide: 'IUserRepository',
          useValue: mockRepository,
        },
      ],
    }).compile();

    useCase = module.get<LoginUseCase>(LoginUseCase);
    repository = module.get<IUserRepository>('IUserRepository');
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(useCase).toBeDefined();
  });

  describe('execute', () => {
    it('should login user successfully with valid credentials', async () => {
      const email = 'test@example.com';
      const password = 'correctpassword';
      const hashedPassword = 'hashedcorrectpassword';

      const mockUser = new UserEntity(
        'user-id-123',
        'testuser',
        hashedPassword,
        'admin',
        email,
      );

      mockRepository.findByUsername.mockResolvedValue(mockUser);
      mockedBcrypt.compare.mockResolvedValue(true as never);

      const consoleInfoSpy = jest.spyOn(console, 'info').mockImplementation();

      const result = await useCase.execute(email, password);

      expect(repository.findByUsername).toHaveBeenCalledWith(email);
      expect(bcrypt.compare).toHaveBeenCalledWith(password, hashedPassword);
      expect(consoleInfoSpy).toHaveBeenCalledWith('LoginUseCase.execute', {
        email,
        userId: mockUser.id,
        isMatch: true,
      });
      expect(result).toEqual(mockUser);

      consoleInfoSpy.mockRestore();
    });

    it('should throw UnauthorizedException when user not found', async () => {
      const email = 'nonexistent@example.com';
      const password = 'anypassword';

      mockRepository.findByUsername.mockResolvedValue(null);

      await expect(useCase.execute(email, password)).rejects.toThrow(
        new UnauthorizedException('Invalid credentials'),
      );

      expect(repository.findByUsername).toHaveBeenCalledWith(email);
      expect(bcrypt.compare).not.toHaveBeenCalled();
    });

    it('should throw UnauthorizedException when password does not match', async () => {
      const email = 'test@example.com';
      const password = 'wrongpassword';
      const hashedPassword = 'hashedcorrectpassword';

      const mockUser = new UserEntity(
        'user-id-123',
        'testuser',
        hashedPassword,
        'admin',
        email,
      );

      mockRepository.findByUsername.mockResolvedValue(mockUser);
      mockedBcrypt.compare.mockResolvedValue(false as never);

      await expect(useCase.execute(email, password)).rejects.toThrow(
        new UnauthorizedException('Invalid credentials'),
      );

      expect(repository.findByUsername).toHaveBeenCalledWith(email);
      expect(bcrypt.compare).toHaveBeenCalledWith(password, hashedPassword);
    });

    it('should handle different user roles', async () => {
      const testCases = [
        { role: 'admin' as const, email: 'admin@test.com' },
        { role: 'staff' as const, email: 'staff@test.com' },
        { role: 'viewer' as const, email: 'viewer@test.com' },
      ];

      for (const testCase of testCases) {
        const password = 'correctpassword';
        const hashedPassword = 'hashedpassword';

        const mockUser = new UserEntity(
          `user-id-${testCase.role}`,
          `${testCase.role}user`,
          hashedPassword,
          testCase.role,
          testCase.email,
        );

        mockRepository.findByUsername.mockResolvedValue(mockUser);
        mockedBcrypt.compare.mockResolvedValue(true as never);

        const consoleInfoSpy = jest.spyOn(console, 'info').mockImplementation();

        const result = await useCase.execute(testCase.email, password);

        expect(result.role).toBe(testCase.role);
        expect(result.email).toBe(testCase.email);
        expect(consoleInfoSpy).toHaveBeenCalledWith('LoginUseCase.execute', {
          email: testCase.email,
          userId: mockUser.id,
          isMatch: true,
        });

        consoleInfoSpy.mockRestore();
        jest.clearAllMocks();
      }
    });

    it('should handle user with refreshToken', async () => {
      const email = 'test@example.com';
      const password = 'correctpassword';
      const hashedPassword = 'hashedpassword';
      const refreshToken = 'existing-refresh-token';

      const mockUser = new UserEntity(
        'user-id-123',
        'testuser',
        hashedPassword,
        'admin',
        email,
        refreshToken,
      );

      mockRepository.findByUsername.mockResolvedValue(mockUser);
      mockedBcrypt.compare.mockResolvedValue(true as never);

      const consoleInfoSpy = jest.spyOn(console, 'info').mockImplementation();

      const result = await useCase.execute(email, password);

      expect(result.refreshToken).toBe(refreshToken);
      expect(result).toEqual(mockUser);

      consoleInfoSpy.mockRestore();
    });

    it('should log correct information on successful login', async () => {
      const email = 'test@example.com';
      const password = 'correctpassword';
      const hashedPassword = 'hashedpassword';

      const mockUser = new UserEntity(
        'user-id-123',
        'testuser',
        hashedPassword,
        'admin',
        email,
      );

      mockRepository.findByUsername.mockResolvedValue(mockUser);
      mockedBcrypt.compare.mockResolvedValue(true as never);

      const consoleInfoSpy = jest.spyOn(console, 'info').mockImplementation();

      await useCase.execute(email, password);

      expect(consoleInfoSpy).toHaveBeenCalledWith('LoginUseCase.execute', {
        email: 'test@example.com',
        userId: 'user-id-123',
        isMatch: true,
      });

      consoleInfoSpy.mockRestore();
    });

    it('should handle repository errors', async () => {
      const email = 'test@example.com';
      const password = 'correctpassword';

      const repositoryError = new Error('Database connection failed');
      mockRepository.findByUsername.mockRejectedValue(repositoryError);

      await expect(useCase.execute(email, password)).rejects.toThrow(repositoryError);

      expect(repository.findByUsername).toHaveBeenCalledWith(email);
      expect(bcrypt.compare).not.toHaveBeenCalled();
    });

    it('should handle bcrypt comparison errors', async () => {
      const email = 'test@example.com';
      const password = 'correctpassword';
      const hashedPassword = 'hashedpassword';

      const mockUser = new UserEntity(
        'user-id-123',
        'testuser',
        hashedPassword,
        'admin',
        email,
      );

      mockRepository.findByUsername.mockResolvedValue(mockUser);

      const bcryptError = new Error('Bcrypt comparison failed');
      mockedBcrypt.compare.mockRejectedValue(bcryptError as never);

      await expect(useCase.execute(email, password)).rejects.toThrow(bcryptError);

      expect(repository.findByUsername).toHaveBeenCalledWith(email);
      expect(bcrypt.compare).toHaveBeenCalledWith(password, hashedPassword);
    });
  });

  describe('edge cases', () => {
    it('should handle empty email', async () => {
      const email = '';
      const password = 'password';

      mockRepository.findByUsername.mockResolvedValue(null);

      await expect(useCase.execute(email, password)).rejects.toThrow(
        new UnauthorizedException('Invalid credentials'),
      );

      expect(repository.findByUsername).toHaveBeenCalledWith('');
    });

    it('should handle empty password', async () => {
      const email = 'test@example.com';
      const password = '';
      const hashedPassword = 'hashedpassword';

      const mockUser = new UserEntity(
        'user-id-123',
        'testuser',
        hashedPassword,
        'admin',
        email,
      );

      mockRepository.findByUsername.mockResolvedValue(mockUser);
      mockedBcrypt.compare.mockResolvedValue(false as never);

      await expect(useCase.execute(email, password)).rejects.toThrow(
        new UnauthorizedException('Invalid credentials'),
      );

      expect(bcrypt.compare).toHaveBeenCalledWith('', hashedPassword);
    });

    it('should handle very long passwords', async () => {
      const email = 'test@example.com';
      const longPassword = 'a'.repeat(1000);
      const hashedPassword = 'hashedpassword';

      const mockUser = new UserEntity(
        'user-id-123',
        'testuser',
        hashedPassword,
        'admin',
        email,
      );

      mockRepository.findByUsername.mockResolvedValue(mockUser);
      mockedBcrypt.compare.mockResolvedValue(true as never);

      const consoleInfoSpy = jest.spyOn(console, 'info').mockImplementation();

      const result = await useCase.execute(email, longPassword);

      expect(bcrypt.compare).toHaveBeenCalledWith(longPassword, hashedPassword);
      expect(result).toEqual(mockUser);

      consoleInfoSpy.mockRestore();
    });

    it('should handle special characters in email', async () => {
      const specialEmail = 'user+test@company-name.co.uk';
      const password = 'correctpassword';
      const hashedPassword = 'hashedpassword';

      const mockUser = new UserEntity(
        'user-id-123',
        'testuser',
        hashedPassword,
        'admin',
        specialEmail,
      );

      mockRepository.findByUsername.mockResolvedValue(mockUser);
      mockedBcrypt.compare.mockResolvedValue(true as never);

      const consoleInfoSpy = jest.spyOn(console, 'info').mockImplementation();

      const result = await useCase.execute(specialEmail, password);

      expect(repository.findByUsername).toHaveBeenCalledWith(specialEmail);
      expect(result.email).toBe(specialEmail);

      consoleInfoSpy.mockRestore();
    });

    it('should handle null user from repository', async () => {
      const email = 'test@example.com';
      const password = 'password';

      mockRepository.findByUsername.mockResolvedValue(null);

      await expect(useCase.execute(email, password)).rejects.toThrow(
        new UnauthorizedException('Invalid credentials'),
      );
    });

    it('should handle undefined user from repository', async () => {
      const email = 'test@example.com';
      const password = 'password';

      mockRepository.findByUsername.mockResolvedValue(undefined);

      await expect(useCase.execute(email, password)).rejects.toThrow(
        new UnauthorizedException('Invalid credentials'),
      );
    });

    it('should handle case-sensitive email comparison', async () => {
      const email = 'Test@Example.Com';
      const password = 'correctpassword';
      const hashedPassword = 'hashedpassword';

      const mockUser = new UserEntity(
        'user-id-123',
        'testuser',
        hashedPassword,
        'admin',
        email.toLowerCase(),
      );

      mockRepository.findByUsername.mockResolvedValue(mockUser);
      mockedBcrypt.compare.mockResolvedValue(true as never);

      const consoleInfoSpy = jest.spyOn(console, 'info').mockImplementation();

      const result = await useCase.execute(email, password);

      expect(repository.findByUsername).toHaveBeenCalledWith(email);
      expect(result).toEqual(mockUser);

      consoleInfoSpy.mockRestore();
    });
  });

  describe('performance considerations', () => {
    it('should handle concurrent login attempts', async () => {
      const email1 = 'user1@example.com';
      const email2 = 'user2@example.com';
      const password = 'correctpassword';
      const hashedPassword = 'hashedpassword';

      const mockUser1 = new UserEntity('user-1', 'user1', hashedPassword, 'admin', email1);
      const mockUser2 = new UserEntity('user-2', 'user2', hashedPassword, 'staff', email2);

      mockRepository.findByUsername
        .mockResolvedValueOnce(mockUser1)
        .mockResolvedValueOnce(mockUser2);

      mockedBcrypt.compare.mockResolvedValue(true as never);

      const consoleInfoSpy = jest.spyOn(console, 'info').mockImplementation();

      const [result1, result2] = await Promise.all([
        useCase.execute(email1, password),
        useCase.execute(email2, password),
      ]);

      expect(result1).toEqual(mockUser1);
      expect(result2).toEqual(mockUser2);
      expect(repository.findByUsername).toHaveBeenCalledTimes(2);
      expect(bcrypt.compare).toHaveBeenCalledTimes(2);

      consoleInfoSpy.mockRestore();
    });
  });
});
