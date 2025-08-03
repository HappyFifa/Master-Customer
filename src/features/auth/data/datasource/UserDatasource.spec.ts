import { Test, TestingModule } from '@nestjs/testing';
import { UserDatasource } from './UserDatasource';
import { PrismaService } from '../../../../core/services/prisma.service';
import { UserEntity, CompanyEntity } from '../../domain/entity/UserEntity';
import { BadRequestException, InternalServerErrorException } from '@nestjs/common';

// Mock data untuk testing
const mockDatabaseUser = {
    id: 'user123',
    username: 'testuser',
    password: 'hashedpassword',
    role: 'admin',
    email: 'test@example.com',
    refreshToken: 'refresh-token-123',
    company_id: 'comp123',
};

const mockDatabaseCompany = {
    company_id: 'comp123',
    company_nm: 'Test Company',
    company_email: 'company@test.com',
    company_phone: '+1234567890',
    domain_url: 'https://test.com',
    logo_url: 'https://test.com/logo.png',
    admin_id: 'admin123',
    admin_full_nm: 'Test Admin',
    admin_email: 'admin@test.com',
    admin_passwd_hash: 'hashedpassword',
    admin_phone: '+0987654321',
    trial_days: 30,
};

describe('UserDatasource', () => {
    let datasource: UserDatasource;
    let prismaService: jest.Mocked<PrismaService>;

    const mockPrismaService = {
        $queryRawUnsafe: jest.fn(),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                UserDatasource,
                { provide: PrismaService, useValue: mockPrismaService },
            ],
        }).compile();

        datasource = module.get<UserDatasource>(UserDatasource);
        prismaService = module.get(PrismaService);
    });

    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('findByUsername', () => {
        const validUsername = 'test@example.com';

        describe('Positive Test Cases', () => {
            it('harus berhasil menemukan user berdasarkan username', async () => {
                // Arrange
                prismaService.$queryRawUnsafe.mockResolvedValue([mockDatabaseUser]);

                // Act
                const result = await datasource.findByUsername(validUsername);

                // Assert
                expect(prismaService.$queryRawUnsafe).toHaveBeenCalledWith(
                    'SELECT * FROM company.sp_login_user($1)',
                    validUsername,
                );
                expect(prismaService.$queryRawUnsafe).toHaveBeenCalledTimes(1);
                expect(result).toBeInstanceOf(UserEntity);
                expect(result?.id).toBe(mockDatabaseUser.id);
                expect(result?.username).toBe(mockDatabaseUser.username);
                expect(result?.email).toBe(mockDatabaseUser.email);
                expect(result?.role).toBe(mockDatabaseUser.role);
                expect(result?.password).toBe(mockDatabaseUser.password);
            });

            it('harus return null ketika user tidak ditemukan', async () => {
                // Arrange
                prismaService.$queryRawUnsafe.mockResolvedValue([]);

                // Act
                const result = await datasource.findByUsername(validUsername);

                // Assert
                expect(prismaService.$queryRawUnsafe).toHaveBeenCalledWith(
                    'SELECT * FROM company.sp_login_user($1)',
                    validUsername,
                );
                expect(result).toBeNull();
            });

            it('harus return null ketika query result undefined', async () => {
                // Arrange
                prismaService.$queryRawUnsafe.mockResolvedValue(undefined as any);

                // Act
                const result = await datasource.findByUsername(validUsername);

                // Assert
                expect(result).toBeNull();
            });

            it('harus trim whitespace dari username input', async () => {
                // Arrange
                const usernameWithSpaces = '  test@example.com  ';
                const trimmedUsername = 'test@example.com';
                prismaService.$queryRawUnsafe.mockResolvedValue([mockDatabaseUser]);

                // Act
                await datasource.findByUsername(usernameWithSpaces);

                // Assert
                expect(prismaService.$queryRawUnsafe).toHaveBeenCalledWith(
                    'SELECT * FROM company.sp_login_user($1)',
                    trimmedUsername,
                );
            });

            it('harus berhasil dengan user yang memiliki role staff', async () => {
                // Arrange
                const staffUser = { ...mockDatabaseUser, role: 'staff' };
                prismaService.$queryRawUnsafe.mockResolvedValue([staffUser]);

                // Act
                const result = await datasource.findByUsername(validUsername);

                // Assert
                expect(result?.role).toBe('staff');
            });

            it('harus berhasil dengan user yang memiliki role viewer', async () => {
                // Arrange
                const viewerUser = { ...mockDatabaseUser, role: 'viewer' };
                prismaService.$queryRawUnsafe.mockResolvedValue([viewerUser]);

                // Act
                const result = await datasource.findByUsername(validUsername);

                // Assert
                expect(result?.role).toBe('viewer');
            });

            it('harus berhasil dengan user yang tidak memiliki email', async () => {
                // Arrange
                const userWithoutEmail = { ...mockDatabaseUser, email: null };
                prismaService.$queryRawUnsafe.mockResolvedValue([userWithoutEmail]);

                // Act
                const result = await datasource.findByUsername(validUsername);

                // Assert
                expect(result?.email).toBeUndefined();
            });

            it('harus berhasil dengan user yang tidak memiliki refresh token', async () => {
                // Arrange
                const userWithoutRefreshToken = { ...mockDatabaseUser, refreshToken: null };
                prismaService.$queryRawUnsafe.mockResolvedValue([userWithoutRefreshToken]);

                // Act
                const result = await datasource.findByUsername(validUsername);

                // Assert
                expect(result?.refreshToken).toBeUndefined();
            });
        });

        describe('Negative Test Cases', () => {
            it('harus throw BadRequestException ketika username null', async () => {
                // Act & Assert
                await expect(datasource.findByUsername(null as any)).rejects.toThrow(
                    BadRequestException,
                );
                await expect(datasource.findByUsername(null as any)).rejects.toThrow(
                    'Username/email is required and must be a valid string',
                );
                expect(prismaService.$queryRawUnsafe).not.toHaveBeenCalled();
            });

            it('harus throw BadRequestException ketika username undefined', async () => {
                // Act & Assert
                await expect(datasource.findByUsername(undefined as any)).rejects.toThrow(
                    BadRequestException,
                );
                expect(prismaService.$queryRawUnsafe).not.toHaveBeenCalled();
            });

            it('harus throw BadRequestException ketika username bukan string', async () => {
                // Act & Assert
                await expect(datasource.findByUsername(123 as any)).rejects.toThrow(
                    BadRequestException,
                );
                expect(prismaService.$queryRawUnsafe).not.toHaveBeenCalled();
            });

            it('harus throw BadRequestException ketika username string kosong', async () => {
                // Act & Assert
                await expect(datasource.findByUsername('')).rejects.toThrow(
                    BadRequestException,
                );
                expect(prismaService.$queryRawUnsafe).not.toHaveBeenCalled();
            });

            it('harus throw BadRequestException ketika username hanya whitespace', async () => {
                // Act & Assert
                await expect(datasource.findByUsername('   ')).rejects.toThrow(
                    BadRequestException,
                );
                expect(prismaService.$queryRawUnsafe).not.toHaveBeenCalled();
            });

            it('harus throw InternalServerErrorException ketika user memiliki role invalid', async () => {
                // Arrange
                const userWithInvalidRole = { ...mockDatabaseUser, role: 'invalid_role' };
                prismaService.$queryRawUnsafe.mockResolvedValue([userWithInvalidRole]);

                // Act & Assert
                await expect(datasource.findByUsername(validUsername)).rejects.toThrow(
                    InternalServerErrorException,
                );
                await expect(datasource.findByUsername(validUsername)).rejects.toThrow(
                    'Invalid user role configuration',
                );
            });

            it('harus throw InternalServerErrorException ketika database error', async () => {
                // Arrange
                const databaseError = new Error('Connection timeout');
                prismaService.$queryRawUnsafe.mockRejectedValue(databaseError);

                // Act & Assert
                await expect(datasource.findByUsername(validUsername)).rejects.toThrow(
                    InternalServerErrorException,
                );
                await expect(datasource.findByUsername(validUsername)).rejects.toThrow(
                    'Failed to retrieve user information',
                );
            });

            it('harus propagate BadRequestException dari method ini sendiri', async () => {
                // Act & Assert
                await expect(datasource.findByUsername('')).rejects.toThrow(
                    BadRequestException,
                );
            });

            it('harus propagate InternalServerErrorException dari role validation', async () => {
                // Arrange
                const userWithInvalidRole = { ...mockDatabaseUser, role: 'super_admin' };
                prismaService.$queryRawUnsafe.mockResolvedValue([userWithInvalidRole]);

                // Act & Assert
                await expect(datasource.findByUsername(validUsername)).rejects.toThrow(
                    InternalServerErrorException,
                );
            });
        });

        describe('Edge Test Cases', () => {
            it('harus handle username dengan karakter khusus', async () => {
                // Arrange
                const specialUsername = 'user+test@example.com';
                prismaService.$queryRawUnsafe.mockResolvedValue([mockDatabaseUser]);

                // Act
                const result = await datasource.findByUsername(specialUsername);

                // Assert
                expect(prismaService.$queryRawUnsafe).toHaveBeenCalledWith(
                    'SELECT * FROM company.sp_login_user($1)',
                    specialUsername,
                );
                expect(result).toBeInstanceOf(UserEntity);
            });

            it('harus handle username yang sangat panjang', async () => {
                // Arrange
                const longUsername = 'a'.repeat(255) + '@example.com';
                prismaService.$queryRawUnsafe.mockResolvedValue([]);

                // Act
                const result = await datasource.findByUsername(longUsername);

                // Assert
                expect(prismaService.$queryRawUnsafe).toHaveBeenCalledWith(
                    'SELECT * FROM company.sp_login_user($1)',
                    longUsername,
                );
                expect(result).toBeNull();
            });

            it('harus handle SQL injection attempt', async () => {
                // Arrange
                const maliciousUsername = "'; DROP TABLE users; --";
                prismaService.$queryRawUnsafe.mockResolvedValue([]);

                // Act
                const result = await datasource.findByUsername(maliciousUsername);

                // Assert
                expect(prismaService.$queryRawUnsafe).toHaveBeenCalledWith(
                    'SELECT * FROM company.sp_login_user($1)',
                    maliciousUsername,
                );
                expect(result).toBeNull();
            });

            it('harus handle case-sensitive username', async () => {
                // Arrange
                const upperCaseUsername = 'TEST@EXAMPLE.COM';
                prismaService.$queryRawUnsafe.mockResolvedValue([]);

                // Act
                const result = await datasource.findByUsername(upperCaseUsername);

                // Assert
                expect(prismaService.$queryRawUnsafe).toHaveBeenCalledWith(
                    'SELECT * FROM company.sp_login_user($1)',
                    upperCaseUsername,
                );
                expect(result).toBeNull();
            });

            it('harus handle query result dengan multiple users (ambil yang pertama)', async () => {
                // Arrange
                const multipleUsers = [mockDatabaseUser, { ...mockDatabaseUser, id: 'user456' }];
                prismaService.$queryRawUnsafe.mockResolvedValue(multipleUsers);

                // Act
                const result = await datasource.findByUsername(validUsername);

                // Assert
                expect(result?.id).toBe(mockDatabaseUser.id); // ambil yang pertama
            });

            it('harus handle user dengan field missing/null dari database', async () => {
                // Arrange
                const incompleteUser = {
                    id: 'user123',
                    username: 'testuser',
                    password: 'hashedpassword',
                    role: 'admin',
                    company_id: 'comp123',
                    // missing email dan refreshToken
                };
                prismaService.$queryRawUnsafe.mockResolvedValue([incompleteUser]);

                // Act
                const result = await datasource.findByUsername(validUsername);

                // Assert
                expect(result?.email).toBeUndefined();
                expect(result?.refreshToken).toBeUndefined();
            });

            it('harus handle database response yang bukan array', async () => {
                // Arrange
                prismaService.$queryRawUnsafe.mockResolvedValue(null as any);

                // Act
                const result = await datasource.findByUsername(validUsername);

                // Assert
                expect(result).toBeNull();
            });
        });
    });

    describe('findByCompanyEmail', () => {
        const validCompanyEmail = 'company@test.com';

        describe('Positive Test Cases', () => {
            it('harus berhasil menemukan company berdasarkan email', async () => {
                // Arrange
                prismaService.$queryRawUnsafe.mockResolvedValue([mockDatabaseCompany]);

                // Act
                const result = await datasource.findByCompanyEmail(validCompanyEmail);

                // Assert
                expect(prismaService.$queryRawUnsafe).toHaveBeenCalledWith(
                    'SELECT * FROM company.sp_find_company_by_email($1)',
                    validCompanyEmail.toLowerCase(),
                );
                expect(result).toBeInstanceOf(CompanyEntity);
                expect(result?.company_nm).toBe(mockDatabaseCompany.company_nm);
                expect(result?.company_email).toBe(mockDatabaseCompany.company_email);
            });

            it('harus return null ketika company tidak ditemukan', async () => {
                // Arrange
                prismaService.$queryRawUnsafe.mockResolvedValue([]);

                // Act
                const result = await datasource.findByCompanyEmail(validCompanyEmail);

                // Assert
                expect(result).toBeNull();
            });

            it('harus convert email ke lowercase dan trim whitespace', async () => {
                // Arrange
                const emailWithSpacesAndCaps = '  COMPANY@TEST.COM  ';
                const expectedEmail = 'company@test.com';
                prismaService.$queryRawUnsafe.mockResolvedValue([mockDatabaseCompany]);

                // Act
                await datasource.findByCompanyEmail(emailWithSpacesAndCaps);

                // Assert
                expect(prismaService.$queryRawUnsafe).toHaveBeenCalledWith(
                    'SELECT * FROM company.sp_find_company_by_email($1)',
                    expectedEmail,
                );
            });
        });

        describe('Negative Test Cases', () => {
            it('harus throw BadRequestException ketika company email null', async () => {
                // Act & Assert
                await expect(datasource.findByCompanyEmail(null as any)).rejects.toThrow(
                    BadRequestException,
                );
                await expect(datasource.findByCompanyEmail(null as any)).rejects.toThrow(
                    'Company email is required and must be a valid string',
                );
            });

            it('harus throw BadRequestException ketika company email undefined', async () => {
                // Act & Assert
                await expect(datasource.findByCompanyEmail(undefined as any)).rejects.toThrow(
                    BadRequestException,
                );
            });

            it('harus throw BadRequestException ketika company email bukan string', async () => {
                // Act & Assert
                await expect(datasource.findByCompanyEmail(123 as any)).rejects.toThrow(
                    BadRequestException,
                );
            });

            it('harus throw BadRequestException ketika company email string kosong', async () => {
                // Act & Assert
                await expect(datasource.findByCompanyEmail('')).rejects.toThrow(
                    BadRequestException,
                );
            });

            it('harus throw BadRequestException ketika company email hanya whitespace', async () => {
                // Act & Assert
                await expect(datasource.findByCompanyEmail('   ')).rejects.toThrow(
                    BadRequestException,
                );
            });
        });

        describe('Edge Test Cases', () => {
            it('harus handle email dengan format khusus', async () => {
                // Arrange
                const specialEmail = 'company+test@example.com';
                prismaService.$queryRawUnsafe.mockResolvedValue([mockDatabaseCompany]);

                // Act
                const result = await datasource.findByCompanyEmail(specialEmail);

                // Assert
                expect(prismaService.$queryRawUnsafe).toHaveBeenCalledWith(
                    'SELECT * FROM company.sp_find_company_by_email($1)',
                    specialEmail.toLowerCase(),
                );
            });

            it('harus handle email yang sangat panjang', async () => {
                // Arrange
                const longEmail = 'a'.repeat(200) + '@example.com';
                prismaService.$queryRawUnsafe.mockResolvedValue([]);

                // Act
                const result = await datasource.findByCompanyEmail(longEmail);

                // Assert
                expect(result).toBeNull();
            });
        });
    });

    describe('findByUserEmail', () => {
        const validUserEmail = 'user@test.com';

        describe('Positive Test Cases', () => {
            it('harus return true ketika user email ditemukan', async () => {
                // Arrange
                prismaService.$queryRawUnsafe.mockResolvedValue([{ count: 1 }]);

                // Act
                const result = await datasource.findByUserEmail(validUserEmail);

                // Assert
                expect(prismaService.$queryRawUnsafe).toHaveBeenCalledWith(
                    'SELECT COUNT(*) as count FROM company.tb_m_user WHERE email = $1',
                    validUserEmail.toLowerCase(),
                );
                expect(result).toBe(true);
            });

            it('harus return false ketika user email tidak ditemukan', async () => {
                // Arrange
                prismaService.$queryRawUnsafe.mockResolvedValue([{ count: 0 }]);

                // Act
                const result = await datasource.findByUserEmail(validUserEmail);

                // Assert
                expect(result).toBe(false);
            });

            it('harus normalize email dengan case insensitive', async () => {
                // Arrange
                const upperCaseEmail = 'USER@TEST.COM';
                prismaService.$queryRawUnsafe.mockResolvedValue([{ count: 1 }]);

                // Act
                const result = await datasource.findByUserEmail(upperCaseEmail);

                // Assert
                expect(prismaService.$queryRawUnsafe).toHaveBeenCalledWith(
                    'SELECT COUNT(*) as count FROM company.tb_m_user WHERE email = $1',
                    upperCaseEmail.toLowerCase(),
                );
                expect(result).toBe(true);
            });

            it('harus return false ketika query result null', async () => {
                // Arrange
                prismaService.$queryRawUnsafe.mockResolvedValue(null as any);

                // Act
                const result = await datasource.findByUserEmail(validUserEmail);

                // Assert
                expect(result).toBe(false);
            });
        });

        describe('Negative Test Cases', () => {
            it('harus handle database error gracefully', async () => {
                // Arrange
                const databaseError = new Error('Connection failed');
                prismaService.$queryRawUnsafe.mockRejectedValue(databaseError);

                // Act & Assert
                await expect(datasource.findByUserEmail(validUserEmail)).rejects.toThrow(
                    'Failed to check user email existence',
                );
            });

            it('harus handle empty email string', async () => {
                // Arrange
                const emptyEmail = '';

                // Act & Assert
                await expect(datasource.findByUserEmail(emptyEmail)).rejects.toThrow(BadRequestException);
                await expect(datasource.findByUserEmail(emptyEmail)).rejects.toThrow('User email is required and must be a valid string');
            });

            it('harus handle email dengan special characters', async () => {
                // Arrange
                const specialEmail = 'user+test@example.com';
                prismaService.$queryRawUnsafe.mockResolvedValue([{ count: 1 }]);

                // Act
                const result = await datasource.findByUserEmail(specialEmail);

                // Assert
                expect(prismaService.$queryRawUnsafe).toHaveBeenCalledWith(
                    'SELECT COUNT(*) as count FROM company.tb_m_user WHERE email = $1',
                    specialEmail.toLowerCase(),
                );
                expect(result).toBe(true);
            });

            it('harus handle email yang sangat panjang', async () => {
                // Arrange
                const longEmail = 'a'.repeat(200) + '@example.com';
                prismaService.$queryRawUnsafe.mockResolvedValue([{ count: 0 }]);

                // Act
                const result = await datasource.findByUserEmail(longEmail);

                // Assert
                expect(result).toBe(false);
            });
        });

        describe('Edge Test Cases', () => {
            it('harus handle user email null', async () => {
                // Act & Assert
                await expect(datasource.findByUserEmail(null as any)).rejects.toThrow(
                    'User email is required and must be a valid string',
                );
            });

            it('harus handle user email undefined', async () => {
                // Act & Assert
                await expect(datasource.findByUserEmail(undefined as any)).rejects.toThrow(
                    'User email is required and must be a valid string',
                );
            });

            it('harus handle user email string kosong', async () => {
                // Act & Assert
                await expect(datasource.findByUserEmail('')).rejects.toThrow(
                    'User email is required and must be a valid string',
                );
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
            it('harus berhasil create company baru', async () => {
                // Arrange
                const createResult = [{ company_id: 'comp123', user_id: 'user456' }];
                prismaService.$queryRawUnsafe.mockResolvedValue(createResult);

                // Act
                const result = await datasource.create(validCompanyEntity);

                // Assert
                expect(prismaService.$queryRawUnsafe).toHaveBeenCalledWith(
                    'SELECT * FROM company.sp_register_company($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::integer)',
                    validCompanyEntity.company_nm.trim(),
                    validCompanyEntity.company_email.trim().toLowerCase(),
                    validCompanyEntity.company_phone.trim(),
                    validCompanyEntity.domain_url.trim(),
                    validCompanyEntity.logo_url.trim(),
                    validCompanyEntity.admin_full_nm.trim(),
                    validCompanyEntity.admin_email.trim().toLowerCase(),
                    validCompanyEntity.admin_passwd_hash,
                    validCompanyEntity.admin_phone?.trim(),
                    validCompanyEntity.trial_days || 30,
                );
                expect(result).toBeInstanceOf(CompanyEntity);
                expect(result.company_id).toBe('comp123');
                expect(result.admin_id).toBe('user456');
            });

            it('harus set company_id dan admin_id dari response database', async () => {
                // Arrange
                const createResult = [{ company_id: 'newComp789', user_id: 'newUser123' }];
                prismaService.$queryRawUnsafe.mockResolvedValue(createResult);

                // Act
                const result = await datasource.create(validCompanyEntity);

                // Assert
                expect(result.company_id).toBe('newComp789');
                expect(result.admin_id).toBe('newUser123');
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
                    60,
                );
                const createResult = [{ company_id: 'comp456', user_id: 'user789' }];
                prismaService.$queryRawUnsafe.mockResolvedValue(createResult);

                // Act
                const result = await datasource.create(companyWithOptional);

                // Assert
                expect(result.trial_days).toBe(60);
                expect(result.admin_phone).toBe('+0987654321');
            });
        });

        describe('Negative Test Cases', () => {
            it('harus throw BadRequestException ketika company data null', async () => {
                // Act & Assert
                await expect(datasource.create(null as any)).rejects.toThrow(BadRequestException);
                await expect(datasource.create(null as any)).rejects.toThrow('Company data is required');
            });

            it('harus throw BadRequestException ketika required field kosong', async () => {
                // Arrange
                const invalidCompany = new CompanyEntity(
                    '', // company_nm kosong
                    'company@test.com',
                    '+1234567890',
                    'https://test.com',
                    'https://test.com/logo.png',
                    'Test Admin',
                    'admin@test.com',
                    'hashedpassword',
                );

                // Act & Assert
                await expect(datasource.create(invalidCompany)).rejects.toThrow(BadRequestException);
                await expect(datasource.create(invalidCompany)).rejects.toThrow('company_nm is required and must be a valid string');
            });

            it('harus throw InternalServerErrorException ketika database return empty array', async () => {
                // Arrange
                prismaService.$queryRawUnsafe.mockResolvedValue([]);

                // Act & Assert
                await expect(datasource.create(validCompanyEntity)).rejects.toThrow(InternalServerErrorException);
                await expect(datasource.create(validCompanyEntity)).rejects.toThrow('Failed to create company. Please contact support if the issue persists.');
            });

            it('harus throw InternalServerErrorException ketika database return null', async () => {
                // Arrange
                prismaService.$queryRawUnsafe.mockResolvedValue(null as any);

                // Act & Assert
                await expect(datasource.create(validCompanyEntity)).rejects.toThrow(InternalServerErrorException);
                await expect(datasource.create(validCompanyEntity)).rejects.toThrow('Failed to create company. Please contact support if the issue persists.');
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
                    undefined,
                    undefined,
                );
                const createResult = [{ company_id: 'comp999', user_id: 'user999' }];
                prismaService.$queryRawUnsafe.mockResolvedValue(createResult);

                // Act
                const result = await datasource.create(companyWithUndefined);

                // Assert
                expect(result).toBeInstanceOf(CompanyEntity);
                expect(result.trial_days).toBeUndefined(); // CompanyEntity akan return undefined jika dibuat dengan undefined
                expect(result.admin_phone).toBeUndefined();
            });

            it('harus throw BadRequestException ketika trial_days null', async () => {
                // Arrange
                const companyWithNullTrialDays = new CompanyEntity(
                    'Test Company',
                    'company@test.com',
                    '+1234567890',
                    'https://test.com',
                    'https://test.com/logo.png',
                    'Test Admin',
                    'admin@test.com',
                    'hashedpassword',
                    '+0987654321',
                    null as any,
                );

                // Act & Assert
                await expect(datasource.create(companyWithNullTrialDays)).rejects.toThrow(BadRequestException);
                await expect(datasource.create(companyWithNullTrialDays)).rejects.toThrow('Trial days must be a non-negative number');
            });

            it('harus handle database error dengan proper exception', async () => {
                // Arrange
                const databaseError = new Error('Connection timeout');
                prismaService.$queryRawUnsafe.mockRejectedValue(databaseError);

                // Act & Assert
                await expect(datasource.create(validCompanyEntity)).rejects.toThrow(InternalServerErrorException);
                await expect(datasource.create(validCompanyEntity)).rejects.toThrow('Database connection issue. Please try again later.');
            });
        });
    });
});
