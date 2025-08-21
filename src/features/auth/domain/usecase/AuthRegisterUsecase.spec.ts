import { Test, TestingModule } from '@nestjs/testing';
import { RegisterUseCase } from './AuthRegisterUsecase';
import { IUserRepository } from '../repository/IUserRepository';
import { CompanyEntity } from '../entity/UserEntity';
import { ConflictException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

// Mock bcrypt
jest.mock('bcrypt');
const mockedBcrypt = bcrypt as jest.Mocked<typeof bcrypt>;

describe('AuthRegisterUsecase', () => {
    let useCase: RegisterUseCase;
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
                RegisterUseCase,
                { provide: 'IUserRepository', useValue: mockUserRepository },
            ],
        }).compile();

        useCase = module.get<RegisterUseCase>(RegisterUseCase);
        userRepository = module.get('IUserRepository');
    });

    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('execute', () => {
        const validCompanyEntity = new CompanyEntity(
            'Test Company',
            'company@test.com',
            '+1234567890',
            'https://test.com',
            'https://test.com/logo.png',
            'Test Admin',
            'admin@test.com',
            'password123',
            '+0987654321',
            30,
        );

        const hashedPassword = 'hashedpassword123';

        describe('Kasus Test Positif', () => {
            it('harus berhasil registrasi company dengan data valid', async () => {
                // Arrange
                userRepository.findByUserEmail.mockResolvedValue(false);
                userRepository.findByCompanyEmail.mockResolvedValue(null);
                mockedBcrypt.hash.mockResolvedValue(hashedPassword as never);

                const savedCompany = new CompanyEntity(
                    validCompanyEntity.company_nm,
                    validCompanyEntity.company_email,
                    validCompanyEntity.company_phone,
                    validCompanyEntity.domain_url,
                    validCompanyEntity.logo_url,
                    validCompanyEntity.admin_full_nm,
                    validCompanyEntity.admin_email,
                    hashedPassword,
                    validCompanyEntity.admin_phone,
                    30,
                );
                savedCompany.company_id = 'comp123';
                savedCompany.admin_id = 'admin123';

                userRepository.create.mockResolvedValue(savedCompany);

                // Act
                const result = await useCase.execute(validCompanyEntity);

                // Assert
                expect(userRepository.findByUserEmail).toHaveBeenCalledWith(validCompanyEntity.admin_email);
                expect(userRepository.findByCompanyEmail).toHaveBeenCalledWith(validCompanyEntity.company_email);
                expect(bcrypt.hash).toHaveBeenCalledWith(validCompanyEntity.admin_passwd_hash, 10);
                expect(userRepository.create).toHaveBeenCalledWith(
                    expect.objectContaining({
                        company_nm: validCompanyEntity.company_nm,
                        company_email: validCompanyEntity.company_email,
                        admin_email: validCompanyEntity.admin_email,
                        admin_passwd_hash: hashedPassword,
                        trial_days: 30,
                    }),
                );
                expect(result).toBe(savedCompany);
            });

            it('harus menggunakan default trial_days 30 hari', async () => {
                // Arrange
                userRepository.findByUserEmail.mockResolvedValue(false);
                userRepository.findByCompanyEmail.mockResolvedValue(null);
                mockedBcrypt.hash.mockResolvedValue(hashedPassword as never);

                const savedCompany = new CompanyEntity(
                    validCompanyEntity.company_nm,
                    validCompanyEntity.company_email,
                    validCompanyEntity.company_phone,
                    validCompanyEntity.domain_url,
                    validCompanyEntity.logo_url,
                    validCompanyEntity.admin_full_nm,
                    validCompanyEntity.admin_email,
                    hashedPassword,
                    validCompanyEntity.admin_phone,
                    30,
                );
                userRepository.create.mockResolvedValue(savedCompany);

                // Act
                await useCase.execute(validCompanyEntity);

                // Assert
                expect(userRepository.create).toHaveBeenCalledWith(
                    expect.objectContaining({
                        trial_days: 30, // default value
                    }),
                );
            });

            it('harus berhasil dengan field optional undefined', async () => {
                // Arrange
                const companyWithoutOptional = new CompanyEntity(
                    'Test Company',
                    'company@test.com',
                    '+1234567890',
                    'https://test.com',
                    'https://test.com/logo.png',
                    'Test Admin',
                    'admin@test.com',
                    'password123',
                    undefined, // admin_phone undefined
                    undefined, // trial_days undefined
                );

                userRepository.findByUserEmail.mockResolvedValue(false);
                userRepository.findByCompanyEmail.mockResolvedValue(null);
                mockedBcrypt.hash.mockResolvedValue(hashedPassword as never);

                const savedCompany = new CompanyEntity(
                    companyWithoutOptional.company_nm,
                    companyWithoutOptional.company_email,
                    companyWithoutOptional.company_phone,
                    companyWithoutOptional.domain_url,
                    companyWithoutOptional.logo_url,
                    companyWithoutOptional.admin_full_nm,
                    companyWithoutOptional.admin_email,
                    hashedPassword,
                    undefined,
                    30,
                );
                userRepository.create.mockResolvedValue(savedCompany);

                // Act
                const result = await useCase.execute(companyWithoutOptional);

                // Assert
                expect(userRepository.create).toHaveBeenCalledWith(
                    expect.objectContaining({
                        admin_phone: undefined,
                        trial_days: 30, // tetap menggunakan default
                    }),
                );
                expect(result).toBe(savedCompany);
            });

            it('harus menggunakan bcrypt dengan salt rounds 10', async () => {
                // Arrange
                userRepository.findByUserEmail.mockResolvedValue(false);
                userRepository.findByCompanyEmail.mockResolvedValue(null);
                mockedBcrypt.hash.mockResolvedValue(hashedPassword as never);
                userRepository.create.mockResolvedValue(validCompanyEntity);

                // Act
                await useCase.execute(validCompanyEntity);

                // Assert
                expect(bcrypt.hash).toHaveBeenCalledWith(validCompanyEntity.admin_passwd_hash, 10);
                expect(bcrypt.hash).toHaveBeenCalledTimes(1);
            });

            it('harus membuat CompanyEntity baru dengan data yang benar', async () => {
                // Arrange
                userRepository.findByUserEmail.mockResolvedValue(false);
                userRepository.findByCompanyEmail.mockResolvedValue(null);
                mockedBcrypt.hash.mockResolvedValue(hashedPassword as never);
                userRepository.create.mockResolvedValue(validCompanyEntity);

                // Act
                await useCase.execute(validCompanyEntity);

                // Assert
                const createdEntity = userRepository.create.mock.calls[0][0];
                expect(createdEntity).toBeInstanceOf(CompanyEntity);
                expect(createdEntity.company_nm).toBe(validCompanyEntity.company_nm);
                expect(createdEntity.company_email).toBe(validCompanyEntity.company_email);
                expect(createdEntity.admin_email).toBe(validCompanyEntity.admin_email);
                expect(createdEntity.admin_passwd_hash).toBe(hashedPassword);
            });
        });

        describe('Kasus Test Negatif', () => {
            it('harus throw ConflictException ketika admin email sudah ada', async () => {
                // Arrange
                userRepository.findByUserEmail.mockResolvedValue(true); // email sudah ada
                userRepository.findByCompanyEmail.mockResolvedValue(null);

                // Act & Assert
                await expect(useCase.execute(validCompanyEntity)).rejects.toThrow(
                    ConflictException,
                );
                await expect(useCase.execute(validCompanyEntity)).rejects.toThrow(
                    'Admin email already exists',
                );
                expect(userRepository.findByUserEmail).toHaveBeenCalledWith(validCompanyEntity.admin_email);
                expect(userRepository.findByCompanyEmail).not.toHaveBeenCalled();
                expect(bcrypt.hash).not.toHaveBeenCalled();
                expect(userRepository.create).not.toHaveBeenCalled();
            });

            it('harus throw ConflictException ketika company email sudah ada', async () => {
                // Arrange
                userRepository.findByUserEmail.mockResolvedValue(false);
                userRepository.findByCompanyEmail.mockResolvedValue(validCompanyEntity); // company sudah ada

                // Act & Assert
                await expect(useCase.execute(validCompanyEntity)).rejects.toThrow(
                    ConflictException,
                );
                await expect(useCase.execute(validCompanyEntity)).rejects.toThrow(
                    'Company email already exists',
                );
                expect(userRepository.findByUserEmail).toHaveBeenCalledWith(validCompanyEntity.admin_email);
                expect(userRepository.findByCompanyEmail).toHaveBeenCalledWith(validCompanyEntity.company_email);
                expect(bcrypt.hash).not.toHaveBeenCalled();
                expect(userRepository.create).not.toHaveBeenCalled();
            });

            it('harus propagate error dari bcrypt.hash', async () => {
                // Arrange
                userRepository.findByUserEmail.mockResolvedValue(false);
                userRepository.findByCompanyEmail.mockResolvedValue(null);
                const bcryptError = new Error('Bcrypt hashing failed');
                mockedBcrypt.hash.mockRejectedValue(bcryptError as never);

                // Act & Assert
                await expect(useCase.execute(validCompanyEntity)).rejects.toThrow(bcryptError);
                expect(userRepository.findByUserEmail).toHaveBeenCalled();
                expect(userRepository.findByCompanyEmail).toHaveBeenCalled();
                expect(bcrypt.hash).toHaveBeenCalled();
                expect(userRepository.create).not.toHaveBeenCalled();
            });

            it('harus propagate error dari repository.create', async () => {
                // Arrange
                userRepository.findByUserEmail.mockResolvedValue(false);
                userRepository.findByCompanyEmail.mockResolvedValue(null);
                mockedBcrypt.hash.mockResolvedValue(hashedPassword as never);
                const repositoryError = new Error('Database save failed');
                userRepository.create.mockRejectedValue(repositoryError);

                // Act & Assert
                await expect(useCase.execute(validCompanyEntity)).rejects.toThrow(repositoryError);
                expect(userRepository.findByUserEmail).toHaveBeenCalled();
                expect(userRepository.findByCompanyEmail).toHaveBeenCalled();
                expect(bcrypt.hash).toHaveBeenCalled();
                expect(userRepository.create).toHaveBeenCalled();
            });

            it('harus propagate error dari findByUserEmail', async () => {
                // Arrange
                const repositoryError = new Error('Database query failed');
                userRepository.findByUserEmail.mockRejectedValue(repositoryError);

                // Act & Assert
                await expect(useCase.execute(validCompanyEntity)).rejects.toThrow(repositoryError);
                expect(userRepository.findByUserEmail).toHaveBeenCalledWith(validCompanyEntity.admin_email);
                expect(userRepository.findByCompanyEmail).not.toHaveBeenCalled();
            });

            it('harus propagate error dari findByCompanyEmail', async () => {
                // Arrange
                userRepository.findByUserEmail.mockResolvedValue(false);
                const repositoryError = new Error('Database query failed');
                userRepository.findByCompanyEmail.mockRejectedValue(repositoryError);

                // Act & Assert
                await expect(useCase.execute(validCompanyEntity)).rejects.toThrow(repositoryError);
                expect(userRepository.findByUserEmail).toHaveBeenCalled();
                expect(userRepository.findByCompanyEmail).toHaveBeenCalledWith(validCompanyEntity.company_email);
                expect(bcrypt.hash).not.toHaveBeenCalled();
            });
        });

        describe('Kasus Test Edge', () => {
            it('harus handle company entity dengan email kosong', async () => {
                // Arrange
                const companyWithEmptyEmail = new CompanyEntity(
                    'Test Company',
                    '', // company_email kosong
                    '+1234567890',
                    'https://test.com',
                    'https://test.com/logo.png',
                    'Test Admin',
                    'admin@test.com',
                    'password123',
                    '+0987654321',
                    30,
                );

                userRepository.findByUserEmail.mockResolvedValue(false);
                userRepository.findByCompanyEmail.mockResolvedValue(null);
                mockedBcrypt.hash.mockResolvedValue(hashedPassword as never);
                userRepository.create.mockResolvedValue(companyWithEmptyEmail);

                // Act
                const result = await useCase.execute(companyWithEmptyEmail);

                // Assert
                expect(userRepository.findByCompanyEmail).toHaveBeenCalledWith('');
                expect(result).toBe(companyWithEmptyEmail);
            });

            it('harus handle admin email kosong', async () => {
                // Arrange
                const companyWithEmptyAdminEmail = new CompanyEntity(
                    'Test Company',
                    'company@test.com',
                    '+1234567890',
                    'https://test.com',
                    'https://test.com/logo.png',
                    'Test Admin',
                    '', // admin_email kosong
                    'password123',
                    '+0987654321',
                    30,
                );

                userRepository.findByUserEmail.mockResolvedValue(false);
                userRepository.findByCompanyEmail.mockResolvedValue(null);
                mockedBcrypt.hash.mockResolvedValue(hashedPassword as never);
                userRepository.create.mockResolvedValue(companyWithEmptyAdminEmail);

                // Act
                const result = await useCase.execute(companyWithEmptyAdminEmail);

                // Assert
                expect(userRepository.findByUserEmail).toHaveBeenCalledWith('');
                expect(result).toBe(companyWithEmptyAdminEmail);
            });

            it('harus handle password kosong', async () => {
                // Arrange
                const companyWithEmptyPassword = new CompanyEntity(
                    'Test Company',
                    'company@test.com',
                    '+1234567890',
                    'https://test.com',
                    'https://test.com/logo.png',
                    'Test Admin',
                    'admin@test.com',
                    '', // password kosong
                    '+0987654321',
                    30,
                );

                userRepository.findByUserEmail.mockResolvedValue(false);
                userRepository.findByCompanyEmail.mockResolvedValue(null);
                mockedBcrypt.hash.mockResolvedValue(hashedPassword as never);
                userRepository.create.mockResolvedValue(companyWithEmptyPassword);

                // Act
                await useCase.execute(companyWithEmptyPassword);

                // Assert
                expect(bcrypt.hash).toHaveBeenCalledWith('', 10);
            });

            it('harus handle nilai null pada field optional', async () => {
                // Arrange
                const companyWithNullValues = new CompanyEntity(
                    'Test Company',
                    'company@test.com',
                    '+1234567890',
                    'https://test.com',
                    'https://test.com/logo.png',
                    'Test Admin',
                    'admin@test.com',
                    'password123',
                    null as any, // admin_phone null
                    null as any, // trial_days null
                );

                userRepository.findByUserEmail.mockResolvedValue(false);
                userRepository.findByCompanyEmail.mockResolvedValue(null);
                mockedBcrypt.hash.mockResolvedValue(hashedPassword as never);
                userRepository.create.mockResolvedValue(companyWithNullValues);

                // Act
                const result = await useCase.execute(companyWithNullValues);

                // Assert
                expect(userRepository.create).toHaveBeenCalledWith(
                    expect.objectContaining({
                        admin_phone: null,
                        trial_days: 30, // tetap menggunakan default
                    }),
                );
                expect(result).toBe(companyWithNullValues);
            });

            it('harus handle ketika company_email berisi whitespace', async () => {
                // Arrange
                const companyWithSpaceEmail = new CompanyEntity(
                    'Test Company',
                    '  company@test.com  ', // dengan whitespace
                    '+1234567890',
                    'https://test.com',
                    'https://test.com/logo.png',
                    'Test Admin',
                    'admin@test.com',
                    'password123',
                    '+0987654321',
                    30,
                );

                userRepository.findByUserEmail.mockResolvedValue(false);
                userRepository.findByCompanyEmail.mockResolvedValue(null);
                mockedBcrypt.hash.mockResolvedValue(hashedPassword as never);
                userRepository.create.mockResolvedValue(companyWithSpaceEmail);

                // Act
                await useCase.execute(companyWithSpaceEmail);

                // Assert
                expect(userRepository.findByCompanyEmail).toHaveBeenCalledWith('  company@test.com  ');
            });

            it('harus handle case sensitive email checking', async () => {
                // Arrange
                const companyWithUpperCaseEmail = new CompanyEntity(
                    'Test Company',
                    'COMPANY@TEST.COM',
                    '+1234567890',
                    'https://test.com',
                    'https://test.com/logo.png',
                    'Test Admin',
                    'ADMIN@TEST.COM',
                    'password123',
                    '+0987654321',
                    30,
                );

                userRepository.findByUserEmail.mockResolvedValue(false);
                userRepository.findByCompanyEmail.mockResolvedValue(null);
                mockedBcrypt.hash.mockResolvedValue(hashedPassword as never);
                userRepository.create.mockResolvedValue(companyWithUpperCaseEmail);

                // Act
                await useCase.execute(companyWithUpperCaseEmail);

                // Assert
                expect(userRepository.findByUserEmail).toHaveBeenCalledWith('ADMIN@TEST.COM');
                expect(userRepository.findByCompanyEmail).toHaveBeenCalledWith('COMPANY@TEST.COM');
            });

            it('harus handle trial_days dengan nilai 0', async () => {
                // Arrange
                const companyWithZeroTrial = new CompanyEntity(
                    'Test Company',
                    'company@test.com',
                    '+1234567890',
                    'https://test.com',
                    'https://test.com/logo.png',
                    'Test Admin',
                    'admin@test.com',
                    'password123',
                    '+0987654321',
                    0, // trial_days 0
                );

                userRepository.findByUserEmail.mockResolvedValue(false);
                userRepository.findByCompanyEmail.mockResolvedValue(null);
                mockedBcrypt.hash.mockResolvedValue(hashedPassword as never);
                userRepository.create.mockResolvedValue(companyWithZeroTrial);

                // Act
                await useCase.execute(companyWithZeroTrial);

                // Assert
                expect(userRepository.create).toHaveBeenCalledWith(
                    expect.objectContaining({
                        trial_days: 30, // tetap menggunakan default 30, bukan 0
                    }),
                );
            });

            it('harus handle password yang sudah di-hash', async () => {
                // Arrange
                const companyWithHashedPassword = new CompanyEntity(
                    'Test Company',
                    'company@test.com',
                    '+1234567890',
                    'https://test.com',
                    'https://test.com/logo.png',
                    'Test Admin',
                    'admin@test.com',
                    '$2b$10$alreadyHashedPassword', // password sudah hash
                    '+0987654321',
                    30,
                );

                userRepository.findByUserEmail.mockResolvedValue(false);
                userRepository.findByCompanyEmail.mockResolvedValue(null);
                mockedBcrypt.hash.mockResolvedValue('$2b$10$newHashedPassword' as never);
                userRepository.create.mockResolvedValue(companyWithHashedPassword);

                // Act
                await useCase.execute(companyWithHashedPassword);

                // Assert
                expect(bcrypt.hash).toHaveBeenCalledWith('$2b$10$alreadyHashedPassword', 10);
                expect(userRepository.create).toHaveBeenCalledWith(
                    expect.objectContaining({
                        admin_passwd_hash: '$2b$10$newHashedPassword',
                    }),
                );
            });
        });
    });
});
