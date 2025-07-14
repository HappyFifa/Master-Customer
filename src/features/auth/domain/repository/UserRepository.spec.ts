import { Test, TestingModule } from '@nestjs/testing';
import { UserRepository } from './UserRepository';
import { UserDatasource } from '../../data/datasource/UserDatasource';
import { UserEntity, CompanyEntity } from '../entity/UserEntity';

describe('UserRepository', () => {
    let repository: UserRepository;
    let datasource: jest.Mocked<UserDatasource>;

    const mockDatasource = {
        findByUsername: jest.fn(),
        findByCompanyEmail: jest.fn(),
        findByUserEmail: jest.fn(),
        create: jest.fn(),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                UserRepository,
                { provide: UserDatasource, useValue: mockDatasource },
            ],
        }).compile();

        repository = module.get<UserRepository>(UserRepository);
        datasource = module.get(UserDatasource);
    });

    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('findByUsername', () => {
        const validEmail = 'test@example.com';
        const mockUser = new UserEntity(
            'user123',
            'testuser',
            'hashedpassword',
            'admin',
            validEmail,
        );

        describe('Positive Test Cases', () => {
            it('harus berhasil menemukan user berdasarkan username', async () => {
                // Arrange
                datasource.findByUsername.mockResolvedValue(mockUser);

                // Act
                const result = await repository.findByUsername(validEmail);

                // Assert
                expect(datasource.findByUsername).toHaveBeenCalledWith(validEmail);
                expect(datasource.findByUsername).toHaveBeenCalledTimes(1);
                expect(result).toBe(mockUser);
            });

            it('harus return null ketika user tidak ditemukan', async () => {
                // Arrange
                datasource.findByUsername.mockResolvedValue(null);

                // Act
                const result = await repository.findByUsername(validEmail);

                // Assert
                expect(datasource.findByUsername).toHaveBeenCalledWith(validEmail);
                expect(result).toBeNull();
            });

            it('harus meneruskan semua parameter ke datasource', async () => {
                // Arrange
                datasource.findByUsername.mockResolvedValue(mockUser);

                // Act
                await repository.findByUsername(validEmail);

                // Assert
                expect(datasource.findByUsername).toHaveBeenCalledWith(validEmail);
            });
        });

        describe('Negative Test Cases', () => {
            it('harus propagate error dari datasource', async () => {
                // Arrange
                const datasourceError = new Error('Database connection failed');
                datasource.findByUsername.mockRejectedValue(datasourceError);

                // Act & Assert
                await expect(repository.findByUsername(validEmail)).rejects.toThrow(
                    datasourceError,
                );
                expect(datasource.findByUsername).toHaveBeenCalledWith(validEmail);
            });

            it('harus propagate specific error dari datasource', async () => {
                // Arrange
                const specificError = new Error('User query timeout');
                datasource.findByUsername.mockRejectedValue(specificError);

                // Act & Assert
                await expect(repository.findByUsername(validEmail)).rejects.toThrow(
                    'User query timeout',
                );
            });
        });

        describe('Edge Test Cases', () => {
            it('harus handle username kosong', async () => {
                // Arrange
                datasource.findByUsername.mockResolvedValue(null);

                // Act
                const result = await repository.findByUsername('');

                // Assert
                expect(datasource.findByUsername).toHaveBeenCalledWith('');
                expect(result).toBeNull();
            });

            it('harus handle username null', async () => {
                // Arrange
                datasource.findByUsername.mockResolvedValue(null);

                // Act
                const result = await repository.findByUsername(null as any);

                // Assert
                expect(datasource.findByUsername).toHaveBeenCalledWith(null);
                expect(result).toBeNull();
            });

            it('harus handle username undefined', async () => {
                // Arrange
                datasource.findByUsername.mockResolvedValue(null);

                // Act
                const result = await repository.findByUsername(undefined as any);

                // Assert
                expect(datasource.findByUsername).toHaveBeenCalledWith(undefined);
                expect(result).toBeNull();
            });

            it('harus handle username dengan whitespace', async () => {
                // Arrange
                const usernameWithSpaces = '  test@example.com  ';
                datasource.findByUsername.mockResolvedValue(mockUser);

                // Act
                const result = await repository.findByUsername(usernameWithSpaces);

                // Assert
                expect(datasource.findByUsername).toHaveBeenCalledWith(usernameWithSpaces);
                expect(result).toBe(mockUser);
            });
        });
    });

    describe('findByCompanyEmail', () => {
        const validCompanyEmail = 'company@test.com';
        const mockCompany = new CompanyEntity(
            'Test Company',
            validCompanyEmail,
            '+1234567890',
            'https://test.com',
            'https://test.com/logo.png',
            'Test Admin',
            'admin@test.com',
            'hashedpassword',
            '+0987654321',
            30,
        );

        describe('Positive Test Cases', () => {
            it('harus berhasil menemukan company berdasarkan email', async () => {
                // Arrange
                datasource.findByCompanyEmail.mockResolvedValue(mockCompany);

                // Act
                const result = await repository.findByCompanyEmail(validCompanyEmail);

                // Assert
                expect(datasource.findByCompanyEmail).toHaveBeenCalledWith(validCompanyEmail);
                expect(datasource.findByCompanyEmail).toHaveBeenCalledTimes(1);
                expect(result).toBe(mockCompany);
            });

            it('harus return null ketika company tidak ditemukan', async () => {
                // Arrange
                datasource.findByCompanyEmail.mockResolvedValue(null);

                // Act
                const result = await repository.findByCompanyEmail(validCompanyEmail);

                // Assert
                expect(datasource.findByCompanyEmail).toHaveBeenCalledWith(validCompanyEmail);
                expect(result).toBeNull();
            });

            it('harus meneruskan parameter yang benar ke datasource', async () => {
                // Arrange
                datasource.findByCompanyEmail.mockResolvedValue(mockCompany);

                // Act
                await repository.findByCompanyEmail(validCompanyEmail);

                // Assert
                expect(datasource.findByCompanyEmail).toHaveBeenCalledWith(validCompanyEmail);
            });
        });

        describe('Negative Test Cases', () => {
            it('harus propagate error dari datasource', async () => {
                // Arrange
                const datasourceError = new Error('Database connection failed');
                datasource.findByCompanyEmail.mockRejectedValue(datasourceError);

                // Act & Assert
                await expect(repository.findByCompanyEmail(validCompanyEmail)).rejects.toThrow(
                    datasourceError,
                );
                expect(datasource.findByCompanyEmail).toHaveBeenCalledWith(validCompanyEmail);
            });

            it('harus propagate specific error types', async () => {
                // Arrange
                const timeoutError = new Error('Query timeout');
                datasource.findByCompanyEmail.mockRejectedValue(timeoutError);

                // Act & Assert
                await expect(repository.findByCompanyEmail(validCompanyEmail)).rejects.toThrow(
                    'Query timeout',
                );
            });
        });

        describe('Edge Test Cases', () => {
            it('harus handle company email kosong', async () => {
                // Arrange
                datasource.findByCompanyEmail.mockResolvedValue(null);

                // Act
                const result = await repository.findByCompanyEmail('');

                // Assert
                expect(datasource.findByCompanyEmail).toHaveBeenCalledWith('');
                expect(result).toBeNull();
            });

            it('harus handle company email null', async () => {
                // Arrange
                datasource.findByCompanyEmail.mockResolvedValue(null);

                // Act
                const result = await repository.findByCompanyEmail(null as any);

                // Assert
                expect(datasource.findByCompanyEmail).toHaveBeenCalledWith(null);
                expect(result).toBeNull();
            });

            it('harus handle company email undefined', async () => {
                // Arrange
                datasource.findByCompanyEmail.mockResolvedValue(null);

                // Act
                const result = await repository.findByCompanyEmail(undefined as any);

                // Assert
                expect(datasource.findByCompanyEmail).toHaveBeenCalledWith(undefined);
                expect(result).toBeNull();
            });

            it('harus handle company email dengan format berbeda', async () => {
                // Arrange
                const upperCaseEmail = 'COMPANY@TEST.COM';
                datasource.findByCompanyEmail.mockResolvedValue(mockCompany);

                // Act
                const result = await repository.findByCompanyEmail(upperCaseEmail);

                // Assert
                expect(datasource.findByCompanyEmail).toHaveBeenCalledWith(upperCaseEmail);
                expect(result).toBe(mockCompany);
            });
        });
    });

    describe('findByUserEmail', () => {
        const validUserEmail = 'user@test.com';

        describe('Positive Test Cases', () => {
            it('harus return true ketika user email ditemukan', async () => {
                // Arrange
                datasource.findByUserEmail.mockResolvedValue(true);

                // Act
                const result = await repository.findByUserEmail(validUserEmail);

                // Assert
                expect(datasource.findByUserEmail).toHaveBeenCalledWith(validUserEmail);
                expect(datasource.findByUserEmail).toHaveBeenCalledTimes(1);
                expect(result).toBe(true);
            });

            it('harus return false ketika user email tidak ditemukan', async () => {
                // Arrange
                datasource.findByUserEmail.mockResolvedValue(false);

                // Act
                const result = await repository.findByUserEmail(validUserEmail);

                // Assert
                expect(datasource.findByUserEmail).toHaveBeenCalledWith(validUserEmail);
                expect(result).toBe(false);
            });

            it('harus meneruskan parameter yang benar ke datasource', async () => {
                // Arrange
                datasource.findByUserEmail.mockResolvedValue(true);

                // Act
                await repository.findByUserEmail(validUserEmail);

                // Assert
                expect(datasource.findByUserEmail).toHaveBeenCalledWith(validUserEmail);
            });
        });

        describe('Negative Test Cases', () => {
            it('harus propagate error dari datasource', async () => {
                // Arrange
                const datasourceError = new Error('Database connection failed');
                datasource.findByUserEmail.mockRejectedValue(datasourceError);

                // Act & Assert
                await expect(repository.findByUserEmail(validUserEmail)).rejects.toThrow(
                    datasourceError,
                );
                expect(datasource.findByUserEmail).toHaveBeenCalledWith(validUserEmail);
            });

            it('harus handle database specific errors', async () => {
                // Arrange
                const dbError = new Error('Unique constraint violation');
                datasource.findByUserEmail.mockRejectedValue(dbError);

                // Act & Assert
                await expect(repository.findByUserEmail(validUserEmail)).rejects.toThrow(
                    'Unique constraint violation',
                );
            });
        });

        describe('Edge Test Cases', () => {
            it('harus handle user email kosong', async () => {
                // Arrange
                datasource.findByUserEmail.mockResolvedValue(false);

                // Act
                const result = await repository.findByUserEmail('');

                // Assert
                expect(datasource.findByUserEmail).toHaveBeenCalledWith('');
                expect(result).toBe(false);
            });

            it('harus handle user email null', async () => {
                // Arrange
                datasource.findByUserEmail.mockResolvedValue(false);

                // Act
                const result = await repository.findByUserEmail(null as any);

                // Assert
                expect(datasource.findByUserEmail).toHaveBeenCalledWith(null);
                expect(result).toBe(false);
            });

            it('harus handle user email undefined', async () => {
                // Arrange
                datasource.findByUserEmail.mockResolvedValue(false);

                // Act
                const result = await repository.findByUserEmail(undefined as any);

                // Assert
                expect(datasource.findByUserEmail).toHaveBeenCalledWith(undefined);
                expect(result).toBe(false);
            });

            it('harus handle email dengan format khusus', async () => {
                // Arrange
                const specialEmail = 'user+test@example.com';
                datasource.findByUserEmail.mockResolvedValue(true);

                // Act
                const result = await repository.findByUserEmail(specialEmail);

                // Assert
                expect(datasource.findByUserEmail).toHaveBeenCalledWith(specialEmail);
                expect(result).toBe(true);
            });
        });
    });

    describe('create', () => {
        const validCompanyEntity = new CompanyEntity(
            'Test Company',
            'company@test.com',
            '+1234567890',
            'https://test.com',
            'https://test.com/logo.png',
            'Test Admin',
            'admin@test.com',
            'hashedpassword',
            '+0987654321',
            30,
        );

        describe('Positive Test Cases', () => {
            it('harus berhasil membuat company baru', async () => {
                // Arrange
                const savedCompany = { ...validCompanyEntity };
                savedCompany.company_id = 'comp123';
                savedCompany.admin_id = 'admin123';
                datasource.create.mockResolvedValue(savedCompany);

                // Act
                const result = await repository.create(validCompanyEntity);

                // Assert
                expect(datasource.create).toHaveBeenCalledWith(validCompanyEntity);
                expect(datasource.create).toHaveBeenCalledTimes(1);
                expect(result).toBe(savedCompany);
            });

            it('harus meneruskan company entity yang benar ke datasource', async () => {
                // Arrange
                datasource.create.mockResolvedValue(validCompanyEntity);

                // Act
                await repository.create(validCompanyEntity);

                // Assert
                expect(datasource.create).toHaveBeenCalledWith(validCompanyEntity);
                const passedEntity = datasource.create.mock.calls[0][0];
                expect(passedEntity).toBe(validCompanyEntity);
                expect(passedEntity.company_nm).toBe(validCompanyEntity.company_nm);
                expect(passedEntity.admin_email).toBe(validCompanyEntity.admin_email);
            });

            it('harus return company dengan ID yang telah di-generate', async () => {
                // Arrange
                const companyWithIds = { ...validCompanyEntity };
                companyWithIds.company_id = 'generated-comp-id';
                companyWithIds.admin_id = 'generated-admin-id';
                datasource.create.mockResolvedValue(companyWithIds);

                // Act
                const result = await repository.create(validCompanyEntity);

                // Assert
                expect(result.company_id).toBe('generated-comp-id');
                expect(result.admin_id).toBe('generated-admin-id');
            });

            it('harus berhasil dengan company yang memiliki field optional', async () => {
                // Arrange
                const companyWithOptional = new CompanyEntity(
                    'Test Company',
                    'company@test.com',
                    '+1234567890',
                    'https://test.com',
                    'https://test.com/logo.png',
                    'Test Admin',
                    'admin@test.com',
                    'hashedpassword',
                    '+0987654321',
                    60, // custom trial days
                );
                datasource.create.mockResolvedValue(companyWithOptional);

                // Act
                const result = await repository.create(companyWithOptional);

                // Assert
                expect(datasource.create).toHaveBeenCalledWith(companyWithOptional);
                expect(result).toBe(companyWithOptional);
            });
        });

        describe('Negative Test Cases', () => {
            it('harus propagate error dari datasource', async () => {
                // Arrange
                const datasourceError = new Error('Database save failed');
                datasource.create.mockRejectedValue(datasourceError);

                // Act & Assert
                await expect(repository.create(validCompanyEntity)).rejects.toThrow(
                    datasourceError,
                );
                expect(datasource.create).toHaveBeenCalledWith(validCompanyEntity);
            });

            it('harus propagate constraint violation errors', async () => {
                // Arrange
                const constraintError = new Error('Unique constraint violation: email');
                datasource.create.mockRejectedValue(constraintError);

                // Act & Assert
                await expect(repository.create(validCompanyEntity)).rejects.toThrow(
                    'Unique constraint violation: email',
                );
            });

            it('harus propagate validation errors', async () => {
                // Arrange
                const validationError = new Error('Invalid email format');
                datasource.create.mockRejectedValue(validationError);

                // Act & Assert
                await expect(repository.create(validCompanyEntity)).rejects.toThrow(
                    'Invalid email format',
                );
            });

            it('harus propagate network errors', async () => {
                // Arrange
                const networkError = new Error('Connection timeout');
                datasource.create.mockRejectedValue(networkError);

                // Act & Assert
                await expect(repository.create(validCompanyEntity)).rejects.toThrow(
                    'Connection timeout',
                );
            });
        });

        describe('Edge Test Cases', () => {
            it('harus handle company dengan field optional undefined', async () => {
                // Arrange
                const companyWithUndefined = new CompanyEntity(
                    'Test Company',
                    'company@test.com',
                    '+1234567890',
                    'https://test.com',
                    'https://test.com/logo.png',
                    'Test Admin',
                    'admin@test.com',
                    'hashedpassword',
                    undefined, // admin_phone undefined
                    undefined, // trial_days undefined
                );
                datasource.create.mockResolvedValue(companyWithUndefined);

                // Act
                const result = await repository.create(companyWithUndefined);

                // Assert
                expect(datasource.create).toHaveBeenCalledWith(companyWithUndefined);
                expect(result).toBe(companyWithUndefined);
            });

            it('harus handle company dengan field optional null', async () => {
                // Arrange
                const companyWithNull = new CompanyEntity(
                    'Test Company',
                    'company@test.com',
                    '+1234567890',
                    'https://test.com',
                    'https://test.com/logo.png',
                    'Test Admin',
                    'admin@test.com',
                    'hashedpassword',
                    null as any, // admin_phone null
                    null as any, // trial_days null
                );
                datasource.create.mockResolvedValue(companyWithNull);

                // Act
                const result = await repository.create(companyWithNull);

                // Assert
                expect(datasource.create).toHaveBeenCalledWith(companyWithNull);
                expect(result).toBe(companyWithNull);
            });

            it('harus handle company dengan string kosong pada field required', async () => {
                // Arrange
                const companyWithEmptyStrings = new CompanyEntity(
                    '', // company_nm kosong
                    'company@test.com',
                    '+1234567890',
                    'https://test.com',
                    'https://test.com/logo.png',
                    '', // admin_full_nm kosong
                    'admin@test.com',
                    'hashedpassword',
                    '+0987654321',
                    30,
                );
                datasource.create.mockResolvedValue(companyWithEmptyStrings);

                // Act
                const result = await repository.create(companyWithEmptyStrings);

                // Assert
                expect(datasource.create).toHaveBeenCalledWith(companyWithEmptyStrings);
                expect(result).toBe(companyWithEmptyStrings);
            });

            it('harus handle company dengan trial_days 0', async () => {
                // Arrange
                const companyWithZeroTrial = new CompanyEntity(
                    'Test Company',
                    'company@test.com',
                    '+1234567890',
                    'https://test.com',
                    'https://test.com/logo.png',
                    'Test Admin',
                    'admin@test.com',
                    'hashedpassword',
                    '+0987654321',
                    0, // trial_days 0
                );
                datasource.create.mockResolvedValue(companyWithZeroTrial);

                // Act
                const result = await repository.create(companyWithZeroTrial);

                // Assert
                expect(datasource.create).toHaveBeenCalledWith(companyWithZeroTrial);
                expect(result.trial_days).toBe(0);
            });

            it('harus handle company dengan trial_days negatif', async () => {
                // Arrange
                const companyWithNegativeTrial = new CompanyEntity(
                    'Test Company',
                    'company@test.com',
                    '+1234567890',
                    'https://test.com',
                    'https://test.com/logo.png',
                    'Test Admin',
                    'admin@test.com',
                    'hashedpassword',
                    '+0987654321',
                    -1, // trial_days negatif
                );
                datasource.create.mockResolvedValue(companyWithNegativeTrial);

                // Act
                const result = await repository.create(companyWithNegativeTrial);

                // Assert
                expect(datasource.create).toHaveBeenCalledWith(companyWithNegativeTrial);
                expect(result.trial_days).toBe(-1);
            });
        });
    });
});
