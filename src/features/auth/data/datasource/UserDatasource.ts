// File: src/features/auth/data/datasource/UserDatasource.ts

import { Injectable } from '@nestjs/common';
import { UserEntity } from '../../domain/entity/UserEntity';
import { PrismaService } from 'src/core/services/prisma.service';

export interface IUserDatasource {
  findByUsername(username: string): Promise<UserEntity | null>;
  create(user: UserEntity): Promise<UserEntity>;
}
@Injectable()
export class UserDatasource implements IUserDatasource {
  constructor(private prismaService: PrismaService) {}

  private users: UserEntity[] = [];

  async findByUsername(username: string): Promise<UserEntity | null> {
    return this.users.find((user) => user.username === username) || null;
  }

  async create(user: UserEntity): Promise<UserEntity> {
    // const user = this.prismaService
    const data = await this.prismaService.authUser.create({
      data: {
        USER_NM: user.username,
        PASSWORD: user.password,
        EMAIL: 'fulan@arkamaya.co.id',
        GRP_ID: 'admin',
      },
    });

    this.users.push(user);
    return user;
  }
}
