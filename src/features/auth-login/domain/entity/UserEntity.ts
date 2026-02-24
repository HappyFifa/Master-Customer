// File: src/features/auth/domain/entity/UserEntity.ts
// This file defines the UserEntity class, which represents a user in the system.
// It includes properties such as id, username, password, and role.
// The class can be used to create user objects that can be stored in a database or used
// in application logic.

import { ApiProperty, ApiResponse } from '@nestjs/swagger';
import { IsEnum, IsString, IsNotEmpty } from 'class-validator';

export class CompanyEntity {
  public company_id?: string;
  public admin_id?: string;

  constructor(
    public readonly company_nm: string,
    public readonly company_email: string,
    public readonly company_phone: string,
    public readonly domain_url: string,
    public readonly logo_url: string,
    public readonly admin_full_nm: string,
    public readonly admin_email: string,
    public readonly admin_passwd_hash: string,
    public readonly admin_phone?: string,
    public readonly trial_days?: number,
  ) {}
}

export class UserEntity {
  constructor(
    public readonly id: string,
    public readonly username: string,
    public readonly password: string,
    public readonly role: 'admin' | 'staff' | 'viewer',
    public readonly company_id?: string,
    public readonly email?: string,
    public readonly refreshToken?: string,
  ) {}
}

export class CreateUserDto {
  @IsString()
  @IsNotEmpty()
  username: string;

  @IsString()
  @IsNotEmpty()
  password: string;

  @IsEnum(['admin', 'staff', 'viewer'])
  role: 'admin' | 'staff' | 'viewer';
}

export class LoginDto {
  @ApiProperty({
    description: 'Admin email address',
    example: 'admin@techcorp.com',
  })
  @IsString()
  @IsNotEmpty()
  username: string;

  @ApiProperty({
    description: 'Admin password',
    example: 'satu2tiga',
  })
  @IsString()
  @IsNotEmpty()
  password: string;
}

@ApiResponse({ status: 200, type: LoginResponseDto })
export class LoginResponseDto {
  access_token: string;
  refresh_token?: string;
  user: {
    user_id: string;
    username: string;
    email?: string;
    role: 'admin' | 'staff' | 'viewer';
    company_id?: string;
  };
}
