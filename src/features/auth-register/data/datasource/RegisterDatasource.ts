// File: src/features/auth-register/data/datasource/RegisterDatasource.ts

import {
  Injectable,
  InternalServerErrorException,
  Logger,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { CompanyEntity, UserEntity } from '../../domain/entity/UserEntity';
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

export interface IRegisterDatasource {
  create(user: CompanyEntity): Promise<CompanyEntity>;
}
@Injectable()
export class RegisterDatasource implements IRegisterDatasource {
  private readonly logger = new Logger(RegisterDatasource.name);

  constructor(private readonly prisma: PrismaService) {}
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
      if (
        !user[field] ||
        typeof user[field] !== 'string' ||
        user[field].trim().length === 0
      ) {
        throw new BadRequestException(
          `${field} is required and must be a valid string`,
        );
      }
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(user.company_email)) {
      throw new BadRequestException(
        'Company email must be a valid email address',
      );
    }
    if (!emailRegex.test(user.admin_email)) {
      throw new BadRequestException(
        'Admin email must be a valid email address',
      );
    }

    // Trial days validation
    if (
      user.trial_days !== undefined &&
      (typeof user.trial_days !== 'number' || user.trial_days < 0)
    ) {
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
      console.log(
        '[DEBUG] Password hash yang disimpan ke database:',
        user.admin_passwd_hash,
      );

      // Call stored procedure and get the created IDs
      const result = (await this.prisma.$queryRawUnsafe(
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
      )) as any[];

      this.logger.debug('Result from sp_register_company:', result);

      if (!result || result.length === 0) {
        throw new InternalServerErrorException(
          'Failed to create company - no result returned from database',
        );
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

      if (
        error.message?.includes('conversion from data type') ||
        error.message?.includes('invalid input syntax')
      ) {
        throw new InternalServerErrorException(
          'Invalid data format. Please check the input data types.',
        );
      }

      if (
        error.message?.includes('connection') ||
        error.message?.includes('timeout')
      ) {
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
