// File: src/features/auth/data/datasource/UserDatasource.ts

import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { UserEntity } from '../../domain/entity/UserEntity';
import { PrismaService } from 'src/core/services/prisma.service';

export interface IUserDatasource {
  findByUsername(username: string): Promise<UserEntity | null>;
  create(user: UserEntity): Promise<UserEntity>;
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

  async create(user: UserEntity): Promise<UserEntity> {
    try {
      const result = await this.prisma.authUser.create({
        data: {
          USER_ID: user.id,
          USER_NM: user.username,
          PASSWORD: user.password,
          GRP_ID: user.role,
          EMAIL: user.email ?? null,
        },
      });
      return new UserEntity(
        result.USER_ID,
        result.USER_NM,
        result.PASSWORD,
        result.GRP_ID as 'admin' | 'staff' | 'viewer',
        result.EMAIL ?? undefined,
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
