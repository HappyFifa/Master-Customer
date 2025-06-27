// File: src/features/auth/data/datasource/UserDatasource.ts

import { Injectable } from '@nestjs/common';
import { UserEntity } from '../../domain/entity/UserEntity';
import { PrismaService } from 'src/core/services/prisma.service';

export interface IUserDatasource {
  findByUsername(username: string): Promise<UserEntity | null>;
  create(user: UserEntity): Promise<UserEntity>;
}
@Injectable()
@Injectable()
export class UserDatasource implements IUserDatasource {
  constructor(private readonly prisma: PrismaService) {}

  async findByUsername(username: string): Promise<UserEntity | null> {
    const user = await this.prisma.authUser.findFirst({
      where: { USER_NM: username },
    });
    console.info('UserDatasource.findByUsername', {
      username,
      usr: user,
    });
    if (!user) return null;

    return new UserEntity(
      user.USER_ID,
      user.USER_NM,
      user.PASSWORD,
      user.GRP_ID as 'admin' | 'user' | 'guest',
      user.EMAIL ?? undefined,
    );
  }

  async create(user: UserEntity): Promise<UserEntity> {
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
      result.GRP_ID as 'admin' | 'user' | 'guest',
      result.EMAIL ?? undefined,
    );
  }
}