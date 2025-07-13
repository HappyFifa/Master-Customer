// File: src/features/auth/data/datasource/UserDatasource.ts

import { Injectable, InternalServerErrorException, Logger, BadRequestException } from '@nestjs/common';
import { CompanyEntity, UserEntity } from '../../domain/entity/UserEntity';
import { PrismaService } from '../../../../core/services/prisma.service';

// Database response interface for type safety
interface DatabaseUser {
  id: string;
  username: string;
  password: string;
  role: string;
  email?: string;
  refreshToken?: string;
}

export interface IUserDatasource {
  findByUsername(username: string): Promise<UserEntity | null>;
  create(user: CompanyEntity): Promise<CompanyEntity>;
}
@Injectable()
export class UserDatasource implements IUserDatasource {
  private readonly logger = new Logger(UserDatasource.name);

  constructor(private readonly prisma: PrismaService) {}

  async findByUsername(username: string): Promise<UserEntity | null> {
    // Input validation
    if (!username || typeof username !== 'string' || username.trim().length === 0) {
      throw new BadRequestException('Username/email is required and must be a valid string');
    }

    const trimmedUsername = username.trim();

    try {
      const users = await this.prisma.$queryRawUnsafe<Array<DatabaseUser>>(
        `SELECT * FROM company.sp_login_user($1)`,
        trimmedUsername,
      );

      const user = users?.[0];

      this.logger.debug('User lookup result', {
        username: trimmedUsername,
        found: !!user,
        userId: user?.id,
      });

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

      return new UserEntity(
        user.id,
        user.username,
        user.password,
        user.role as 'admin' | 'staff' | 'viewer',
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
      // Call stored procedure without retrieving return values since we just need execution success
      await this.prisma.$executeRawUnsafe(
        `SELECT company.sp_register_company($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::integer)`,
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
      );

      this.logger.log('Company created successfully', {
        companyEmail: user.company_email,
        adminEmail: user.admin_email,
      });

      return new CompanyEntity(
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
    } catch (error) {
      this.logger.error('Database error in create', {
        companyEmail: user.company_email,
        adminEmail: user.admin_email,
        error: error.message,
        errorCode: error.code,
      });

      // Handle specific database errors
      if (error.code === 'P2002') {
        throw new InternalServerErrorException(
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
}
