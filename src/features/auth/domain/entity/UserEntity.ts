// File: src/features/auth/domain/entity/UserEntity.ts
// This file defines the UserEntity class, which represents a user in the system.
// It includes properties such as id, username, password, and role.
// The class can be used to create user objects that can be stored in a database or used
// in application logic.

import { ApiResponse } from "@nestjs/swagger";
import { IsEnum, IsString } from "class-validator";

export class UserEntity {
  constructor(
    public readonly id: string,
    public readonly username: string,
    public readonly password: string,
    public readonly role: 'admin' | 'staff' | 'viewer',
    public readonly email?: string,
    public readonly refreshToken?: string
  ) {}
}


export class CreateUserDto {
  @IsString()
  username: string;

  @IsString()
  password: string;

  @IsEnum(['admin', 'staff', 'viewer'])
  role: 'admin' | 'staff' | 'viewer';
}

export class LoginDto {
  @IsString()
  username: string;

  @IsString()
  password: string;
}

@ApiResponse({ status: 200, type: LoginResponseDto })
export class LoginResponseDto {
  access_token: string;
}