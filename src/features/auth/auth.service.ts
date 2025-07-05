// File: src/features/auth/auth.service.ts

import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { RegisterUseCase } from './domain/usecase/AuthRegisterUsecase';
import { LoginUseCase } from './domain/usecase/AuthLoginUsecase';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AuthService {
  constructor(
    private readonly registerUseCase: RegisterUseCase,
    private readonly loginUseCase: LoginUseCase,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService, // Assuming ConfigService is imported from @nestjs/config
  ) {}

  async register(
    username: string,
    password: string,
    role: 'admin' | 'user' | 'guest',
  ) {
    try {
      return await this.registerUseCase.execute(username, password, role);
    } catch (error) {
      console.error('AuthService.register error:', error);
      throw error; // Biar NestJS balikin error yang sesuai
    }
  }

  // async login(
  //   username: string,
  //   password: string,
  // ): Promise<{
  //   access_token: string;
  //   refresh_token: string;
  // }> {
  //   const user = await this.loginUseCase.execute(username, password);
  //   const payload = { sub: user.id, username: user.username, role: user.role };

  //   const accessToken = this.jwtService.sign(payload);

  //   const refreshToken = this.jwtService.sign(payload, {
  //     secret: this.config.get<string>('JWT_REFRESH_TOKEN_SECRET'),
  //     expiresIn: this.config.get<string>('JWT_REFRESH_TOKEN_EXPIRES_IN'),
  //   });

  //   // TODO: Implement refresh token persistence for revocation support if needed
  //   return {
  //     access_token: accessToken,
  //     refresh_token: refreshToken,
  //   };
  // }

  async login(username: string, password: string) {
    const user = await this.loginUseCase.execute(username, password);
    const payload = { sub: user.id, username: user.username, role: user.role };

    const accessToken = this.jwtService.sign(payload); // pakai config default dari module
    const refreshToken = this.jwtService.sign(payload, {
      secret: this.config.get<string>('JWT_REFRESH_TOKEN_SECRET'),
      expiresIn:
        this.config
          .get<string>('JWT_REFRESH_TOKEN_EXPIRES_IN')
          ?.replace(/['"]/g, '') ?? '15m',
    });

    return {
      access_token: accessToken,
      refresh_token: refreshToken,
    };
  }
}
