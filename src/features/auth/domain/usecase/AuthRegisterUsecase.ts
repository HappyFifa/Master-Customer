// File: src/features/auth/domain/usecase/LoginUseCase.ts
// This file defines the LoginUseCase class, which handles user login functionality.
// It includes methods for validating user credentials and returning user information if successful.
// It uses bcrypt for password hashing and a user repository for data access.
// It is part of the authentication feature in a NestJS application.
//

import * as bcrypt from 'bcrypt';
import { IUserRepository } from '../repository/IUserRepository';
import { UserEntity } from '../entity/UserEntity';
import { Inject, Injectable } from '@nestjs/common';

@Injectable()
export class RegisterUseCase {
  constructor(
    @Inject('IUserRepository')
    private readonly repo: IUserRepository,
  ) { }

  async execute(username: string, password: string, role: string) {
    const hash = await bcrypt.hash(password, 10);
    const newUser = new UserEntity();
    newUser.username = username;
    newUser.password = hash;
    newUser.role = role as 'admin' | 'user' | 'guest';
    return this.repo.create(newUser);
  }
}
