import { Test, TestingModule } from '@nestjs/testing';
import { LoginUseCase } from './AuthLoginUsecase';
import { IUserRepository } from '../repository/IUserRepository';
import { UserEntity } from '../entity/UserEntity';
import { UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

// Mock bcrypt
jest.mock('bcrypt');
const mockedBcrypt = bcrypt as jest.Mocked<typeof bcrypt>;

describe('AuthLoginUsecase', () => {
    let useCase: LoginUseCase;
    let userRepository: jest.Mocked<IUserRepository>;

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
                { provide: 'IUserRepository', useValue: mockUserRepository },
            ],
        }).compile();

        useCase = module.get<LoginUseCase>(LoginUseCase);
        userRepository = module.get('IUserRepository');
    });

    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('execute', () => {
        const validEmail = 'test@example.com';
        const validPassword = 'password123';
        const hashedPassword = 'hashedpassword123';

        const mockUser = new UserEntity(
            'user123',
            'testuser',
            hashedPassword,
            'admin',
            validEmail,
        );

        describe('Kasus Test Positif', () => {
            it('harus berhasil login dengan credentials yang valid', async () => {
                // Arrange
                const consoleSpy = jest.spyOn(console, 'info').mockImplementation();
                userRepository.findByUsername.mockResolvedValue(mockUser);
                mockedBcrypt.compare.mockResolvedValue(true as never);

                // Act
                const result = await useCase.execute(validEmail, validPassword);

                // Assert
                expect(userRepository.findByUsername).toHaveBeenCalledWith(validEmail);
                expect(userRepository.findByUsername).toHaveBeenCalledTimes(1);
                expect(bcrypt.compare).toHaveBeenCalledWith(validPassword, hashedPassword);
                expect(bcrypt.compare).toHaveBeenCalledTimes(1);
                expect(result).toBe(mockUser);
                expect(consoleSpy).toHaveBeenCalledWith('LoginUseCase.execute', {
                    email: validEmail,
                    userId: mockUser.id,
                    isMatch: true,
                });

                consoleSpy.mockRestore();
            });

            it('harus return user object yang lengkap', async () => {
                // Arrange
                userRepository.findByUsername.mockResolvedValue(mockUser);
                mockedBcrypt.compare.mockResolvedValue(true as never);

                // Act
                const result = await useCase.execute(validEmail, validPassword);

                // Assert
                expect(result).toBeInstanceOf(UserEntity);
                expect(result.id).toBe(mockUser.id);
                expect(result.username).toBe(mockUser.username);
                expect(result.email).toBe(mockUser.email);
                expect(result.role).toBe(mockUser.role);
                expect(result.password).toBe(mockUser.password);
            });

            it('harus berhasil dengan user yang memiliki role staff', async () => {
                // Arrange
                const staffUser = new UserEntity(
                    'staff123',
                    'staffuser',
                    hashedPassword,
                    'staff',
                    validEmail,
                );
                userRepository.findByUsername.mockResolvedValue(staffUser);
                mockedBcrypt.compare.mockResolvedValue(true as never);

                // Act
                const result = await useCase.execute(validEmail, validPassword);

                // Assert
                expect(result).toBe(staffUser);
                expect(result.role).toBe('staff');
            });

            it('harus berhasil dengan user yang memiliki role viewer', async () => {
                // Arrange
                const viewerUser = new UserEntity(
                    'viewer123',
                    'vieweruser',
                    hashedPassword,
                    'viewer',
                    validEmail,
                );
                userRepository.findByUsername.mockResolvedValue(viewerUser);
                mockedBcrypt.compare.mockResolvedValue(true as never);

                // Act
                const result = await useCase.execute(validEmail, validPassword);

                // Assert
                expect(result).toBe(viewerUser);
                expect(result.role).toBe('viewer');
            });

            it('harus berhasil dengan user yang tidak memiliki email', async () => {
                // Arrange
                const userWithoutEmail = new UserEntity(
                    'user123',
                    'testuser',
                    hashedPassword,
                    'admin',
                    undefined, // email undefined
                );
                userRepository.findByUsername.mockResolvedValue(userWithoutEmail);
                mockedBcrypt.compare.mockResolvedValue(true as never);

                // Act
                const result = await useCase.execute(validEmail, validPassword);

                // Assert
                expect(result).toBe(userWithoutEmail);
                expect(result.email).toBeUndefined();
            });
        });

        describe('Kasus Test Negatif', () => {
            it('harus throw UnauthorizedException ketika user tidak ditemukan', async () => {
                // Arrange
                userRepository.findByUsername.mockResolvedValue(null);

                // Act & Assert
                await expect(useCase.execute(validEmail, validPassword)).rejects.toThrow(
                    UnauthorizedException,
                );
                await expect(useCase.execute(validEmail, validPassword)).rejects.toThrow(
                    'Invalid credentials',
                );
                expect(userRepository.findByUsername).toHaveBeenCalledWith(validEmail);
                expect(bcrypt.compare).not.toHaveBeenCalled();
            });

            it('harus throw UnauthorizedException ketika password tidak cocok', async () => {
                // Arrange
                userRepository.findByUsername.mockResolvedValue(mockUser);
                mockedBcrypt.compare.mockResolvedValue(false as never);

                // Act & Assert
                await expect(useCase.execute(validEmail, validPassword)).rejects.toThrow(
                    UnauthorizedException,
                );
                await expect(useCase.execute(validEmail, validPassword)).rejects.toThrow(
                    'Invalid credentials',
                );
                expect(userRepository.findByUsername).toHaveBeenCalledWith(validEmail);
                expect(bcrypt.compare).toHaveBeenCalledWith(validPassword, hashedPassword);
            });

            it('harus propagate error dari repository', async () => {
                // Arrange
                const repositoryError = new Error('Database connection failed');
                userRepository.findByUsername.mockRejectedValue(repositoryError);

                // Act & Assert
                await expect(useCase.execute(validEmail, validPassword)).rejects.toThrow(
                    repositoryError,
                );
                expect(userRepository.findByUsername).toHaveBeenCalledWith(validEmail);
                expect(bcrypt.compare).not.toHaveBeenCalled();
            });

            it('harus propagate error dari bcrypt.compare', async () => {
                // Arrange
                userRepository.findByUsername.mockResolvedValue(mockUser);
                const bcryptError = new Error('Bcrypt comparison failed');
                mockedBcrypt.compare.mockRejectedValue(bcryptError as never);

                // Act & Assert
                await expect(useCase.execute(validEmail, validPassword)).rejects.toThrow(
                    bcryptError,
                );
                expect(userRepository.findByUsername).toHaveBeenCalledWith(validEmail);
                expect(bcrypt.compare).toHaveBeenCalledWith(validPassword, hashedPassword);
            });

            it('harus tidak log ketika user tidak ditemukan', async () => {
                // Arrange
                const consoleSpy = jest.spyOn(console, 'info').mockImplementation();
                userRepository.findByUsername.mockResolvedValue(null);

                // Act & Assert
                await expect(useCase.execute(validEmail, validPassword)).rejects.toThrow(
                    UnauthorizedException,
                );
                expect(consoleSpy).not.toHaveBeenCalled();

                consoleSpy.mockRestore();
            });

            it('harus tidak log ketika password tidak cocok', async () => {
                // Arrange
                const consoleSpy = jest.spyOn(console, 'info').mockImplementation();
                userRepository.findByUsername.mockResolvedValue(mockUser);
                mockedBcrypt.compare.mockResolvedValue(false as never);

                // Act & Assert
                await expect(useCase.execute(validEmail, validPassword)).rejects.toThrow(
                    UnauthorizedException,
                );
                expect(consoleSpy).not.toHaveBeenCalled();

                consoleSpy.mockRestore();
            });
        });

        describe('Kasus Test Edge', () => {
            it('harus handle email kosong', async () => {
                // Arrange
                userRepository.findByUsername.mockResolvedValue(null);

                // Act & Assert
                await expect(useCase.execute('', validPassword)).rejects.toThrow(
                    UnauthorizedException,
                );
                expect(userRepository.findByUsername).toHaveBeenCalledWith('');
            });

            it('harus handle password kosong', async () => {
                // Arrange
                userRepository.findByUsername.mockResolvedValue(mockUser);
                mockedBcrypt.compare.mockResolvedValue(false as never);

                // Act & Assert
                await expect(useCase.execute(validEmail, '')).rejects.toThrow(
                    UnauthorizedException,
                );
                expect(bcrypt.compare).toHaveBeenCalledWith('', hashedPassword);
            });

            it('harus handle email null', async () => {
                // Arrange
                userRepository.findByUsername.mockResolvedValue(null);

                // Act & Assert
                await expect(useCase.execute(null as any, validPassword)).rejects.toThrow(
                    UnauthorizedException,
                );
                expect(userRepository.findByUsername).toHaveBeenCalledWith(null);
            });

            it('harus handle password null', async () => {
                // Arrange
                userRepository.findByUsername.mockResolvedValue(mockUser);
                mockedBcrypt.compare.mockResolvedValue(false as never);

                // Act & Assert
                await expect(useCase.execute(validEmail, null as any)).rejects.toThrow(
                    UnauthorizedException,
                );
                expect(bcrypt.compare).toHaveBeenCalledWith(null, hashedPassword);
            });

            it('harus handle email undefined', async () => {
                // Arrange
                userRepository.findByUsername.mockResolvedValue(null);

                // Act & Assert
                await expect(useCase.execute(undefined as any, validPassword)).rejects.toThrow(
                    UnauthorizedException,
                );
                expect(userRepository.findByUsername).toHaveBeenCalledWith(undefined);
            });

            it('harus handle password undefined', async () => {
                // Arrange
                userRepository.findByUsername.mockResolvedValue(mockUser);
                mockedBcrypt.compare.mockResolvedValue(false as never);

                // Act & Assert
                await expect(useCase.execute(validEmail, undefined as any)).rejects.toThrow(
                    UnauthorizedException,
                );
                expect(bcrypt.compare).toHaveBeenCalledWith(undefined, hashedPassword);
            });

            it('harus handle user dengan password kosong/null', async () => {
                // Arrange
                const userWithEmptyPassword = new UserEntity(
                    'user123',
                    'testuser',
                    '', // password kosong
                    'admin',
                    validEmail,
                );
                userRepository.findByUsername.mockResolvedValue(userWithEmptyPassword);
                mockedBcrypt.compare.mockResolvedValue(false as never);

                // Act & Assert
                await expect(useCase.execute(validEmail, validPassword)).rejects.toThrow(
                    UnauthorizedException,
                );
                expect(bcrypt.compare).toHaveBeenCalledWith(validPassword, '');
            });

            it('harus handle user dengan username kosong', async () => {
                // Arrange
                const userWithEmptyUsername = new UserEntity(
                    'user123',
                    '', // username kosong
                    hashedPassword,
                    'admin',
                    validEmail,
                );
                userRepository.findByUsername.mockResolvedValue(userWithEmptyUsername);
                mockedBcrypt.compare.mockResolvedValue(true as never);

                // Act
                const result = await useCase.execute(validEmail, validPassword);

                // Assert
                expect(result).toBe(userWithEmptyUsername);
                expect(result.username).toBe('');
            });

            it('harus handle case-sensitive email lookup', async () => {
                // Arrange
                const upperCaseEmail = 'TEST@EXAMPLE.COM';
                userRepository.findByUsername.mockResolvedValue(null);

                // Act & Assert
                await expect(useCase.execute(upperCaseEmail, validPassword)).rejects.toThrow(
                    UnauthorizedException,
                );
                expect(userRepository.findByUsername).toHaveBeenCalledWith(upperCaseEmail);
            });

            it('harus handle string dengan whitespace', async () => {
                // Arrange
                const emailWithSpaces = '  test@example.com  ';
                const passwordWithSpaces = '  password123  ';
                userRepository.findByUsername.mockResolvedValue(null);

                // Act & Assert
                await expect(useCase.execute(emailWithSpaces, passwordWithSpaces)).rejects.toThrow(
                    UnauthorizedException,
                );
                expect(userRepository.findByUsername).toHaveBeenCalledWith(emailWithSpaces);
            });

            it('harus log dengan benar ketika password cocok', async () => {
                // Arrange
                const consoleSpy = jest.spyOn(console, 'info').mockImplementation();
                userRepository.findByUsername.mockResolvedValue(mockUser);
                mockedBcrypt.compare.mockResolvedValue(true as never);

                // Act
                await useCase.execute(validEmail, validPassword);

                // Assert
                expect(consoleSpy).toHaveBeenCalledWith('LoginUseCase.execute', {
                    email: validEmail,
                    userId: mockUser.id,
                    isMatch: true,
                });

                consoleSpy.mockRestore();
            });

            it('harus handle user dengan semua field optional undefined', async () => {
                // Arrange
                const minimalUser = new UserEntity(
                    'user123',
                    'testuser',
                    hashedPassword,
                    'admin',
                    undefined, // email undefined
                    undefined, // refreshToken undefined
                );
                userRepository.findByUsername.mockResolvedValue(minimalUser);
                mockedBcrypt.compare.mockResolvedValue(true as never);

                // Act
                const result = await useCase.execute(validEmail, validPassword);

                // Assert
                expect(result).toBe(minimalUser);
                expect(result.email).toBeUndefined();
                expect(result.refreshToken).toBeUndefined();
            });
        });
    });
});
