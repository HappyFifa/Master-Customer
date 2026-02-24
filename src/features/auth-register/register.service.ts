// File: src/features/auth/auth.service.ts

import {
  Injectable,
  ConflictException,
  InternalServerErrorException,
  UnauthorizedException,
  NotFoundException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { RegisterUseCase } from './domain/usecase/AuthRegisterUsecase';
import { ConfigService } from '@nestjs/config';
import { CompanyEntity } from './domain/entity/UserEntity';
import { RegistrationDto } from './presentation/dto/RegisterDto';

@Injectable()
export class RegisterService {
  constructor(
    private readonly registerUseCase: RegisterUseCase,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService, // Assuming ConfigService is imported from @nestjs/config
  ) {}

  async register(req: RegistrationDto) {
    try {
      // Convert DTO to Entity
      console.log(
        '[DEBUG] Password hash diterima di register:',
        req.admin_passwd_hash,
      );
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
      if (
        error.message ===
        'Failed to create company. Please contact support if the issue persists.'
      ) {
        throw new InternalServerErrorException(error.message);
      }
      if (error.message === 'Failed to check user email existence') {
        throw new InternalServerErrorException(error.message);
      }
      if (
        error.message === 'Failed to retrieve company information' ||
        error.message === 'Failed to retrieve user information'
      ) {
        throw new InternalServerErrorException('Failed to create company');
      }
      throw new InternalServerErrorException(error.message || 'Unknown error');
    }
  }
}
