// File: src/features/auth/data/datasource/UserDatasource.ts

import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { CompanyEntity, UserEntity } from '../../domain/entity/UserEntity';
import { PrismaService } from 'src/core/services/prisma.service';

export interface IUserDatasource {
  findByUsername(username: string): Promise<UserEntity | null>;
  create(user: CompanyEntity): Promise<CompanyEntity> ;
}
@Injectable()
export class UserDatasource implements IUserDatasource {
  constructor(private readonly prisma: PrismaService) {}

  async findByUsername(email: string): Promise<UserEntity | null> {
    const [user] = await this.prisma.$queryRawUnsafe<Array<UserEntity>>(
      `SELECT * FROM company.sp_login_user($1)`,
      email,
    );

    console.info('UserDatasource.findByUsername', {
      email,
      usr: user,
    });
    if (!user) return null;

    return new UserEntity(
      user.id,
      user.username,
      user.password,
      user.role as 'admin' | 'staff' | 'viewer',
      user.email ?? undefined,
      user.refreshToken ?? undefined,
      // user.USER_ID,
      // user.USER_NM,
      // user.PASSWORD,
      // user.GRP_ID as 'admin' | 'staff' | 'viewer',
      // user.EMAIL ?? undefined,
    );
  }

  async create(user: CompanyEntity): Promise<CompanyEntity> {
    try {
      await this.prisma.$queryRawUnsafe(
        `SELECT company.sp_register_company(
    $1, $2, $3, $4, $5, $6, $7, $8, $9, $10
  )`,
        user.company_nm,
        user.company_email,
        user.company_phone,
        user.domain_url,
        user.logo_url,
        user.admin_full_nm,
        user.admin_email,
        user.admin_passwd_hash,
        user.admin_phonse,
        user.trial_days,
      );
      return new CompanyEntity(
        user.company_nm,
        user.company_email,
        user.company_phone,
        user.domain_url,
        user.logo_url,
        user.admin_full_nm,
        user.admin_email,
        user.admin_passwd_hash,
        user.admin_phonse,
        user.trial_days,
      );
    } catch (e: any) {
      console.error('UserDatasource.create error:', e);

      if (
        e.code === 'P2002' || // unique constraint (jika pakai PostgreSQL / MySQL)
        e.message?.includes('conversion from data type')
      ) {
        throw new InternalServerErrorException(
          'Failed to save user data. Check the database structure again (password/column type does not match).',
        );
      }

      throw new InternalServerErrorException(
        'There was an issue saving the user data. Our team is currently fixing it 🛠️',
      );
    }
  }
}
