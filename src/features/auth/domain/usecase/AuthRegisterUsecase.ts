// File: src/features/auth/domain/usecase/LoginUseCase.ts
// This file defines the LoginUseCase class, which handles user login functionality.
// It includes methods for validating user credentials and returning user information if successful.
// It uses bcrypt for password hashing and a user repository for data access.
// It is part of the authentication feature in a NestJS application.
//

import * as bcrypt from 'bcrypt';
import { IUserRepository } from '../repository/IUserRepository';
import { CompanyEntity,UserEntity } from '../entity/UserEntity';
import { v4 as uuidv4 } from 'uuid'
import { ConflictException, Inject, Injectable } from '@nestjs/common';

@Injectable()
export class RegisterUseCase {
  constructor(
    @Inject('IUserRepository')
    private readonly repo: IUserRepository,
  ) {}

  async execute(
    username: string,
    password: string,
    role: 'admin' | 'staff' | 'viewer',
    email?: string,
  ): Promise<CompanyEntity> {
    const existing = await this.repo.findByUsername(username);
    if (existing) throw new ConflictException('Username already taken');

    const hash = await bcrypt.hash(password, 10);

    // const newUser = new CompanyEntity(

    //   uuidv4(),
    //   username,
    //   hash,
    //   role,
    //   email,
    // );
    const newUser = new CompanyEntity(
      username,
      email ?? '',
      '', // Assuming phone is not provided in this context
      '', // Assuming domain_url is not provided in this context
      '', // Assuming logo_url is not provided in this context
      '', // Assuming admin_full_nm is not provided in this context
      email ?? '', // Using email as admin_email
      hash, // Using hashed password as admin_passwd_hash
      '', // Assuming admin_phone is not provided in this context
      30, // Assuming trial_days is set to 30 days by default
    );

    return this.repo.create(newUser);
  }
}