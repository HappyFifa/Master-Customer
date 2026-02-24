// File: src/features/auth/auth.controller.ts

import {
  Controller,
  Post,
  Body,
  UseGuards,
  Request,
  UnauthorizedException,
  InternalServerErrorException,
  HttpCode,
  HttpStatus,
  Get,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBody,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { RegisterService } from '../register.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { RegistrationDto } from '../presentation/dto/RegisterDto';
import { AuthGuard } from '@nestjs/passport';

@ApiTags('register')
@Controller()
export class RegisterController {
  constructor(
    private readonly authService: RegisterService,
    private readonly jwtService: JwtService, // Assuming JwtService is imported from @nestjs/jwt
    private readonly config: ConfigService, // Assuming ConfigService is imported from @nestjs/config
  ) {}

  @Post('register')
  @ApiOperation({ summary: 'Register a new user' })
  @ApiResponse({ status: 201, description: 'User successfully created' })
  register(@Body() dto: RegistrationDto) {
    return this.authService.register(dto).catch((error) => {
      // Tangani error agar response sesuai dengan ekspektasi E2E test
      if (
        error.message ===
        'Failed to create company. Please contact support if the issue persists.'
      ) {
        throw new InternalServerErrorException(
          'Failed to create company. Please contact support if the issue persists.',
        );
      }
      if (error.message === 'Failed to check user email existence') {
        throw new InternalServerErrorException(
          'Failed to check user email existence',
        );
      }
      if (error.message === 'Failed to create company') {
        throw new InternalServerErrorException('Failed to create company');
      }
      throw error;
    });
  }
}
