// File: src/features/auth/data/datasource/UserDatasource.ts

import {
  Injectable,
  InternalServerErrorException,
  Logger,
  BadRequestException,
} from '@nestjs/common';
import { UserEntity } from '../../../auth-login/domain/entity/UserEntity';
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
  findById(userId: string): Promise<UserEntity | null>;
}

@Injectable()
export class UserDatasource implements IUserDatasource {
  private readonly logger = new Logger(UserDatasource.name);

  constructor(private readonly prisma: PrismaService) {}

  async findById(userId: string): Promise<UserEntity | null> {
    // Input validation
    if (!userId || typeof userId !== 'string' || userId.trim().length === 0) {
      throw new BadRequestException(
        'User ID is required and must be a valid string',
      );
    }

    const trimmedUserId = userId.trim();

    try {
      const users = await this.prisma.$queryRawUnsafe(
        `SELECT u.user_id as id, u.email as username, u.password_hash as password, u.role_cd as role, u.email, u.company_id
         FROM company.tb_m_user u 
         WHERE u.user_id = $1 AND u.is_deleted = false`,
        trimmedUserId,
      );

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
        user.company_id,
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
