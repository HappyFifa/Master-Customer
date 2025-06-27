// File: src/features/auth/auth.service.ts

import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { RegisterUseCase } from './domain/usecase/AuthRegisterUsecase';
import { LoginUseCase } from './domain/usecase/AuthLoginUsecase';

@Injectable()
export class AuthService {
  constructor(
    private readonly registerUseCase: RegisterUseCase,
    private readonly loginUseCase: LoginUseCase,
    private readonly jwtService: JwtService,
  ) {}

  async register(
    username: string,
    password: string,
    role: 'admin' | 'user' | 'guest',
  ) {
    return this.registerUseCase.execute(username, password, role);
  }

  async login(username: string, password: string):Promise<{ access_token: string }> {
    const user = await this.loginUseCase.execute(username, password);

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    console.info('AuthService.login', {
      username,
      userId: user.id,
      role: user.role,
      // dbPassword: user.password, // Removed for security reasons
    });

    const payload = { username: user.username, sub: user.id, role: user.role };
    return { access_token: this.jwtService.sign(payload) };
  }
}
