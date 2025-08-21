// File: src/features/auth/data/datasource/UserDatasource.ts

import { Injectable, InternalServerErrorException, Logger, BadRequestException, ConflictException } from '@nestjs/common';
import { CompanyEntity, UserEntity } from '@/features/auth/domain/entity/UserEntity';
import { PrismaService } from '@/core/services/prisma.service';

// Database response interface for type safety
interface DatabaseUser {
  id: string;
  username: string;
  password: string;
  role: string;
  company_id?: string;
  email?: string;
  refreshToken?: string;
}

export interface IUserDatasource {
  findByUsername(username: string): Promise<UserEntity | null>;
  findByCompanyEmail(companyEmail: string): Promise<CompanyEntity | null>;
  findByUserEmail(userEmail: string): Promise<boolean>;
  findById(userId: string): Promise<UserEntity | null>;
  create(user: CompanyEntity): Promise<CompanyEntity>;
}
@Injectable()
export class UserDatasource implements IUserDatasource {
  private readonly logger = new Logger(UserDatasource.name);

  constructor(private readonly prisma: PrismaService) { }

  async findByUsername(username: string): Promise<UserEntity | null> {
    // Input validation
    if (!username || typeof username !== 'string' || username.trim().length === 0) {
      throw new BadRequestException('Username/email is required and must be a valid string');
    }

    const trimmedUsername = username.trim();

    try {
      const users = await this.prisma.$queryRawUnsafe(
        `SELECT * FROM company.sp_login_user($1)`,
        trimmedUsername,
      ) as Array<DatabaseUser>;

      const user = users?.[0];

      this.logger.debug('User lookup result', {
        username: trimmedUsername,
        found: !!user,
        userId: user?.id,
        password_hash: user?.password,
      });
      if (user) {
        console.log('[DEBUG] Password hash dari database:', user.password);
      }

      if (!user) {
        return null;
      }

      // Validate role from database
      const validRoles = ['admin', 'staff', 'viewer'] as const;
      if (!validRoles.includes(user.role as any)) {
        this.logger.error(`Invalid user role from database: ${user.role}`, {
          userId: user.id,
          username: trimmedUsername,
        });
        throw new InternalServerErrorException('Invalid user role configuration');
      }

      // Validasi company_id harus ada dan string
      if (!user.company_id || typeof user.company_id !== 'string' || user.company_id.trim() === '') {
        this.logger.error('User login tanpa company_id, data tidak valid', {
          userId: user.id,
          username: trimmedUsername,
        });
        throw new InternalServerErrorException('User login tidak memiliki company_id');
      }

      return new UserEntity(
        user.id,
        user.username,
        user.password,
        user.role as 'admin' | 'staff' | 'viewer',
        user.company_id,
        user.email ?? undefined,
        user.refreshToken ?? undefined,
      );
    } catch (error) {
      if (error instanceof BadRequestException || error instanceof InternalServerErrorException) {
        throw error;
      }

      this.logger.error('Database error in findByUsername', {
        username: trimmedUsername,
        error: error.message,
        stack: error.stack,
      });

      throw new InternalServerErrorException('Failed to retrieve user information');
    }
  }

  async findByCompanyEmail(companyEmail: string): Promise<CompanyEntity | null> {
    // Input validation
    if (!companyEmail || typeof companyEmail !== 'string' || companyEmail.trim().length === 0) {
      throw new BadRequestException('Company email is required and must be a valid string');
    }

    const trimmedEmail = companyEmail.trim().toLowerCase();

    try {
      const companies = await this.prisma.$queryRawUnsafe(
        `SELECT * FROM company.sp_find_company_by_email($1)`,
        trimmedEmail,
      ) as Array<any>;

      const company = companies?.[0];

      this.logger.debug('Company lookup result', {
        companyEmail: trimmedEmail,
        found: !!company,
        companyId: company?.id,
      });

      if (!company) {
        return null;
      }

      // Create and return CompanyEntity
      return new CompanyEntity(
        company.company_nm,
        company.company_email,
        company.company_phone,
        company.domain_url,
        company.logo_url,
        company.admin_full_nm,
        company.admin_email,
        company.admin_passwd_hash,
        company.admin_phone,
        company.trial_days,
      );
    } catch (error) {
      if (error instanceof BadRequestException || error instanceof InternalServerErrorException) {
        throw error;
      }

      this.logger.error('Database error in findByCompanyEmail', {
        companyEmail: trimmedEmail,
        error: error.message,
        stack: error.stack,
      });

      throw new InternalServerErrorException('Failed to retrieve company information');
    }
  }

  async findByUserEmail(userEmail: string): Promise<boolean> {
    // Input validation
    if (!userEmail || typeof userEmail !== 'string' || userEmail.trim().length === 0) {
      throw new BadRequestException('User email is required and must be a valid string');
    }

    const trimmedEmail = userEmail.trim().toLowerCase();

    try {
      // Check if user exists by email using a simple count query
      const result = await this.prisma.$queryRawUnsafe(
        `SELECT COUNT(*) as count FROM company.tb_m_user WHERE email = $1`,
        trimmedEmail,
      ) as Array<{ count: number }>;

      const count = result?.[0]?.count || 0;

      this.logger.debug('User email existence check result', {
        userEmail: trimmedEmail,
        exists: count > 0,
        count,
      });

      return count > 0;
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }

      this.logger.error('Database error in findByUserEmail', {
        userEmail: trimmedEmail,
        error: error.message,
        stack: error.stack,
      });

      throw new InternalServerErrorException('Failed to check user email existence');
    }
  }

  async create(user: CompanyEntity): Promise<CompanyEntity> {
    // Input validation
    if (!user) {
      throw new BadRequestException('Company data is required');
    }

    const requiredFields = [
      'company_nm',
      'company_email',
      'company_phone',
      'domain_url',
      'logo_url',
      'admin_full_nm',
      'admin_email',
      'admin_passwd_hash',
    ];

    for (const field of requiredFields) {
      if (!user[field] || typeof user[field] !== 'string' || user[field].trim().length === 0) {
        throw new BadRequestException(`${field} is required and must be a valid string`);
      }
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(user.company_email)) {
      throw new BadRequestException('Company email must be a valid email address');
    }
    if (!emailRegex.test(user.admin_email)) {
      throw new BadRequestException('Admin email must be a valid email address');
    }

    // Trial days validation
    if (user.trial_days !== undefined && (typeof user.trial_days !== 'number' || user.trial_days < 0)) {
      throw new BadRequestException('Trial days must be a non-negative number');
    }

    try {
      this.logger.debug('Calling sp_register_company with:', {
        company_nm: user.company_nm.trim(),
        company_email: user.company_email.trim().toLowerCase(),
        company_phone: user.company_phone.trim(),
        domain_url: user.domain_url.trim(),
        logo_url: user.logo_url.trim(),
        admin_full_nm: user.admin_full_nm.trim(),
        admin_email: user.admin_email.trim().toLowerCase(),
        admin_passwd_hash: user.admin_passwd_hash,
        admin_phone: user.admin_phone?.trim(),
        trial_days: user.trial_days || 30,
      });
      // Log hash yang benar-benar dikirim ke database
      console.log('[DEBUG] Password hash yang disimpan ke database:', user.admin_passwd_hash);

      // Call stored procedure and get the created IDs
      const result = await this.prisma.$queryRawUnsafe(
        `SELECT * FROM company.sp_register_company($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::integer)`,
        user.company_nm.trim(),
        user.company_email.trim().toLowerCase(),
        user.company_phone.trim(),
        user.domain_url.trim(),
        user.logo_url.trim(),
        user.admin_full_nm.trim(),
        user.admin_email.trim().toLowerCase(),
        user.admin_passwd_hash,
        user.admin_phone?.trim(),
        user.trial_days || 30,
      ) as Array<{ company_id: string, user_id: string }>;

      this.logger.debug('Result from sp_register_company:', result);

      if (!result || result.length === 0) {
        throw new InternalServerErrorException('Failed to create company - no result returned from database');
      }

      const { company_id, user_id } = result[0];

      this.logger.log('Company created successfully', {
        companyId: company_id,
        userId: user_id,
        companyEmail: user.company_email,
        adminEmail: user.admin_email,
      });

      // Create and return CompanyEntity with actual IDs from database
      const createdCompany = new CompanyEntity(
        user.company_nm.trim(),
        user.company_email.trim().toLowerCase(),
        user.company_phone.trim(),
        user.domain_url.trim(),
        user.logo_url.trim(),
        user.admin_full_nm.trim(),
        user.admin_email.trim().toLowerCase(),
        user.admin_passwd_hash,
        user.admin_phone?.trim(),
        user.trial_days,
      );

      // Set the actual IDs returned from stored procedure
      createdCompany.company_id = company_id;
      createdCompany.admin_id = user_id;

      return createdCompany;
    } catch (error) {
      this.logger.error('Database error in create', {
        companyEmail: user.company_email,
        adminEmail: user.admin_email,
        error: error.message,
        errorCode: error.code,
        stack: error.stack,
      });

      // Handle specific database errors
      if (error.code === 'P2002') {
        throw new ConflictException(
          'A company with this email already exists. Please use a different email address.',
        );
      }

      if (error.code === 'P2003') {
        throw new InternalServerErrorException(
          'Foreign key constraint violation. Please check the referenced data.',
        );
      }

      if (error.code === 'P2025') {
        throw new InternalServerErrorException(
          'Required record not found. Please check the input data.',
        );
      }

      if (error.message?.includes('conversion from data type') ||
        error.message?.includes('invalid input syntax')) {
        throw new InternalServerErrorException(
          'Invalid data format. Please check the input data types.',
        );
      }

      if (error.message?.includes('connection') ||
        error.message?.includes('timeout')) {
        throw new InternalServerErrorException(
          'Database connection issue. Please try again later.',
        );
      }

      // Generic error for any other cases
      throw new InternalServerErrorException(
        'Failed to create company. Please contact support if the issue persists.',
      );
    }
  }

  async findById(userId: string): Promise<UserEntity | null> {
    // Input validation
    if (!userId || typeof userId !== 'string' || userId.trim().length === 0) {
      throw new BadRequestException('User ID is required and must be a valid string');
    }

    const trimmedUserId = userId.trim();

    try {
      const users = await this.prisma.$queryRawUnsafe(
        `SELECT u.user_id as id, u.email as username, u.password_hash as password, u.role_cd as role, u.email 
         FROM company.tb_m_user u 
         WHERE u.user_id = $1 AND u.is_deleted = false`,
        trimmedUserId,
      ) as Array<DatabaseUser>;

      const user = users?.[0];

      this.logger.debug('User lookup by ID result', {
        userId: trimmedUserId,
        found: !!user,
        userEmail: user?.email,
      });

      if (!user) {
        return null;
      }

      return new UserEntity(
        user.id,
        user.username,
        user.password,
        user.role as 'admin' | 'staff' | 'viewer',
        user.email,
      );
    } catch (error) {
      this.logger.error('Error finding user by ID', {
        userId: trimmedUserId,
        error: error.message,
        stack: error.stack,
      });

      if (error instanceof BadRequestException) {
        throw error;
      }

      throw new InternalServerErrorException(
        'Failed to find user. Please contact support if the issue persists.',
      );
    }
  }
}
