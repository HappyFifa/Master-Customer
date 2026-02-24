// File: src/features/auth-login/data/datasource/LoginDatasource.ts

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
interface DatabaseLogin {
  id: string;
  username: string;
  password: string;
  role: string;
  company_id?: string;
  email?: string;
  refreshToken?: string;
}

export interface ILoginDatasource {
  findByUsername(username: string): Promise<UserEntity | null>;
  findByCompanyEmail(companyEmail: string): Promise<CompanyEntity | null>;
  findByUserEmail(userEmail: string): Promise<boolean>;
  findById(userId: string): Promise<UserEntity | null>;
}
@Injectable()
export class LoginDatasource implements ILoginDatasource {
  private readonly logger = new Logger(LoginDatasource.name);

  constructor(private readonly prisma: PrismaService) {}

  async findByUsername(username: string): Promise<UserEntity | null> {
    // Input validation
    if (
      !username ||
      typeof username !== 'string' ||
      username.trim().length === 0
    ) {
      throw new BadRequestException(
        'Username/email is required and must be a valid string',
      );
    }

    const trimmedUsername = username.trim();

    try {
      const users = (await this.prisma.$queryRawUnsafe(
        `SELECT * FROM company.sp_login_user($1)`,
        trimmedUsername,
      )) as any[];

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
        throw new InternalServerErrorException(
          'Invalid user role configuration',
        );
      }

      // Validasi company_id harus ada dan string
      if (
        !user.company_id ||
        typeof user.company_id !== 'string' ||
        user.company_id.trim() === ''
      ) {
        this.logger.error('User login tanpa company_id, data tidak valid', {
          userId: user.id,
          username: trimmedUsername,
        });
        throw new InternalServerErrorException(
          'User login tidak memiliki company_id',
        );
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
      if (
        error instanceof BadRequestException ||
        error instanceof InternalServerErrorException
      ) {
        throw error;
      }

      this.logger.error('Database error in findByUsername', {
        username: trimmedUsername,
        error: error.message,
        stack: error.stack,
      });

      throw new InternalServerErrorException(
        'Failed to retrieve user information',
      );
    }
  }

  async findByCompanyEmail(
    companyEmail: string,
  ): Promise<CompanyEntity | null> {
    // Input validation
    if (
      !companyEmail ||
      typeof companyEmail !== 'string' ||
      companyEmail.trim().length === 0
    ) {
      throw new BadRequestException(
        'Company email is required and must be a valid string',
      );
    }

    const trimmedEmail = companyEmail.trim().toLowerCase();

    try {
      const companies = (await this.prisma.$queryRawUnsafe(
        `SELECT * FROM company.sp_find_company_by_email($1)`,
        trimmedEmail,
      )) as any[];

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
      if (
        error instanceof BadRequestException ||
        error instanceof InternalServerErrorException
      ) {
        throw error;
      }

      this.logger.error('Database error in findByCompanyEmail', {
        companyEmail: trimmedEmail,
        error: error.message,
        stack: error.stack,
      });

      throw new InternalServerErrorException(
        'Failed to retrieve company information',
      );
    }
  }

  async findByUserEmail(userEmail: string): Promise<boolean> {
    // Input validation
    if (
      !userEmail ||
      typeof userEmail !== 'string' ||
      userEmail.trim().length === 0
    ) {
      throw new BadRequestException(
        'User email is required and must be a valid string',
      );
    }

    const trimmedEmail = userEmail.trim().toLowerCase();

    try {
      // Check if user exists by email using a simple count query
      const result = (await this.prisma.$queryRawUnsafe(
        `SELECT COUNT(*) as count FROM company.tb_m_user WHERE email = $1`,
        trimmedEmail,
      )) as any[];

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

      throw new InternalServerErrorException(
        'Failed to check user email existence',
      );
    }
  }

  async findById(userId: string): Promise<UserEntity | null> {
    // Input validation
    if (!userId || typeof userId !== 'string' || userId.trim().length === 0) {
      throw new BadRequestException(
        'User ID is required and must be a valid string',
      );
    }

    const trimmedUserId = userId.trim();

    try {
      const users = (await this.prisma.$queryRawUnsafe(
        `SELECT u.user_id as id, u.email as username, u.password_hash as password, u.role_cd as role, u.email 
         FROM company.tb_m_user u 
         WHERE u.user_id = $1 AND u.is_deleted = false`,
        trimmedUserId,
      )) as any[];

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
