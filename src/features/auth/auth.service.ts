// File: src/features/auth/auth.service.ts

import { Injectable, ConflictException, InternalServerErrorException, UnauthorizedException, NotFoundException } from '@nestjs/common';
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
      if (error.message?.includes('already exists')) {
        throw new ConflictException(error.message);
      }
      if (error.message === 'Failed to create company. Please contact support if the issue persists.') {
        throw new InternalServerErrorException(error.message);
      }
      if (error.message === 'Failed to check user email existence') {
        throw new InternalServerErrorException(error.message);
      }
      if (error.message === 'Failed to retrieve company information' || error.message === 'Failed to retrieve user information') {
        throw new InternalServerErrorException('Failed to create company');
      }
      throw new InternalServerErrorException(error.message || 'Unknown error');
    }
  }


  async login(email: string, password: string) {
    try {
      const user = await this.loginUseCase.execute(email, password);
      // Pastikan company_id selalu ada
      const company_id = user.company_id ?? null;
      // Mapping user sesuai ekspektasi e2e (user_id, username, company_id, role, email)
      const userResponse = {
        user_id: user.id,
        username: user.username,
        company_id: company_id,
        role: user.role,
        email: user.email,
      };
      const payload = {
        sub: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        iat: Math.floor(Date.now() / 1000)
      };
      const accessToken = this.jwtService.sign(payload);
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
        company_id: company_id,
        user: userResponse,
      };
    } catch (error) {
      // Jika error dari datasource karena data user tidak valid, balas 401 agar login gagal tetap konsisten
      if (error instanceof InternalServerErrorException && error.message?.includes('company_id')) {
        throw new UnauthorizedException('Invalid credentials');
      }
      throw error;
    }
  }

  async refreshToken(refreshToken: string) {
    try {
      const payload = this.jwtService.verify(refreshToken, {
        secret: this.config.get('JWT_REFRESH_TOKEN_SECRET'),
      });
      // Pastikan timestamp baru dengan menghapus iat lama
      const { iat, exp, ...cleanPayload } = payload;
      const newPayload = {
        ...cleanPayload,
        iat: Math.floor(Date.now() / 1000) // Force new timestamp
      };
      const newAccessToken = this.jwtService.sign(newPayload, {
        secret: this.config.get('JWT_ACCESS_TOKEN_SECRET'),
        expiresIn: this.config.get('JWT_ACCESS_TOKEN_EXPIRES_IN'),
      });
      // Generate new refresh token as well
      const newRefreshToken = this.jwtService.sign(newPayload, {
        secret: this.config.get('JWT_REFRESH_TOKEN_SECRET'),
        expiresIn: this.config.get('JWT_REFRESH_TOKEN_EXPIRES_IN'),
      });
      return {
        access_token: newAccessToken,
        refresh_token: newRefreshToken
      };
    } catch (err) {
      throw new UnauthorizedException('Refresh token invalid or expired');
    }
  }

  async getProfile(userId: string) {
    try {
      const user = await this.loginUseCase.findById(userId);
      if (!user) {
        throw new NotFoundException('User not found');
      }
      return {
        user_id: user.id,
        email: user.email,
        username: user.username,
        role: user.role
      };
    } catch (err) {
      throw new InternalServerErrorException('Unable to retrieve user profile');
    }
  }
}
