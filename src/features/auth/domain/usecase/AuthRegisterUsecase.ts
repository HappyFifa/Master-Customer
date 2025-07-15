// File: src/features/auth/domain/usecase/LoginUseCase.ts
// This file defines the LoginUseCase class, which handles user login functionality.
// It includes methods for validating user credentials and returning user information if successful.
// It uses bcrypt for password hashing and a user repository for data access.
// It is part of the authentication feature in a NestJS application.
//

import * as bcrypt from 'bcrypt';
import { IUserRepository } from '../repository/IUserRepository';
import { CompanyEntity,UserEntity } from '../entity/UserEntity';
// import { v4 as uuidv4 } from 'uuid'
import { ConflictException, Inject, Injectable } from '@nestjs/common';

@Injectable()
export class RegisterUseCase {
  constructor(
    @Inject('IUserRepository')
    private readonly repo: IUserRepository,
  ) {}

  async execute(req:CompanyEntity,
  ): Promise<CompanyEntity> {
    try {
      // Check if admin email already exists
      const existingUserEmail = await this.repo.findByUserEmail(req.admin_email);
      if (existingUserEmail) throw new ConflictException('Admin email already exists');

      // Check if company email already exists
      const existingCompany = await this.repo.findByCompanyEmail(req.company_email);
      if (existingCompany) throw new ConflictException('Company email already exists');

      const hash = await bcrypt.hash(req.admin_passwd_hash, 10);

      const newUser = new CompanyEntity(
        req.company_nm,
        req.company_email ?? '',
        req.company_phone, // Assuming phone is not provided in this context
        req.domain_url, // Assuming domain_url is not provided in this context
        req.logo_url, // Assuming logo_url is not provided in this context
        req.admin_full_nm, // Assuming admin_full_nm is not provided in this context
        req.admin_email, // Using email as admin_email
        hash, // Using hashed password as admin_passwd_hash
        req.admin_phone, // Assuming admin_phone is not provided in this context
        30, // Assuming trial_days is set to 30 days by default
      );

      return await this.repo.create(newUser);
    } catch (error) {
      // Re-throw known errors
      if (error instanceof ConflictException) {
        throw error;
      }
      
      // Handle bcrypt errors
      if (error.message?.includes('bcrypt')) {
        throw new Error('Password hashing failed');
      }
      
      // Handle database errors
      if (error.code === 'P2002') {
        throw new ConflictException('Email already exists');
      }
      
      console.error('RegisterUseCase.execute error:', error);
      throw new Error('Registration failed. Please try again.');
    }
  }
}