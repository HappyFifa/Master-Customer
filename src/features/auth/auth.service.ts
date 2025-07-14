// File: src/features/auth/auth.service.ts

import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { RegisterUseCase } from './domain/usecase/AuthRegisterUsecase';
import { LoginUseCase } from './domain/usecase/AuthLoginUsecase';
import { ConfigService } from '@nestjs/config';
import { CompanyEntity } from './domain/entity/UserEntity';
import { RegistrationDto } from './presentation/dto/RegistrationDto';

@Injectable()
export class AuthService {
  constructor(
    private readonly registerUseCase: RegisterUseCase,
    private readonly loginUseCase: LoginUseCase,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService, // Assuming ConfigService is imported from @nestjs/config
  ) { }

  async register(req: RegistrationDto) {
    try {
      // Convert DTO to Entity
      const companyEntity = new CompanyEntity(
        req.company_nm,
        req.company_email,
        req.company_phone,
        req.domain_url,
        req.logo_url,
        req.admin_full_nm,
        req.admin_email,
        req.admin_passwd_hash,
        req.admin_phone,
        req.trial_days,
      );

      return await this.registerUseCase.execute(companyEntity);
    } catch (error) {
      console.error('AuthService.register error:', error);
      throw error; // Biar NestJS balikin error yang sesuai
    }
  }


  async login(email: string, password: string) {
    const user = await this.loginUseCase.execute(email, password);
    const payload = { sub: user.id, email: user.email, role: user.role };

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
      user: {
        user_id: user.id,
        username: user.username,
        email: user.email,
        role: user.role
      }
    };
  }
}
