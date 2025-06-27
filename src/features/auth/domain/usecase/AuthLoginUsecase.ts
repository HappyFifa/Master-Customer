// File : src/features/auth/domain/usecase/LoginUseCase.ts
// This file defines the LoginUseCase class, which handles user login functionality.
// It includes methods for validating user credentials and returning user information if successful.
// It uses bcrypt for password hashing and a user repository for data access.
//// It is part of the authentication feature in a NestJS application.
//

import * as bcrypt from 'bcrypt';
import { IUserRepository } from '../repository/IUserRepository';
import { UserEntity } from '../entity/UserEntity';
import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';

@Injectable()
export class LoginUseCase {
  constructor(
    @Inject('IUserRepository')
    private readonly repo: IUserRepository,
  ) {}

  async execute(username: string, password: string): Promise<UserEntity> {
    const user = await this.repo.findByUsername(username);
    
    if (!user) throw new UnauthorizedException('Invalid credentials');

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) throw new UnauthorizedException('Invalid credentials');
    console.info('LoginUseCase.execute', {
      username,
      userId: user?.id,
      passwordhash: await bcrypt.hash(password, 10),
      dbPassword: user?.password,
      isMatch
    });
    return user;
  }
}
