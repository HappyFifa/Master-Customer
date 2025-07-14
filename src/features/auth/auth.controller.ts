// File: src/features/auth/auth.controller.ts

import {
  Controller,
  Post,
  Body,
  UseGuards,
  Request,
  UnauthorizedException,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBody, ApiResponse } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { CreateUserDto, LoginDto } from './domain/entity/UserEntity';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { RegistrationDto } from './presentation/dto/RegistrationDto';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly jwtService: JwtService, // Assuming JwtService is imported from @nestjs/jwt
    private readonly config: ConfigService, // Assuming ConfigService is imported from @nestjs/config
  ) { }

  @Post('register')
  @ApiOperation({ summary: 'Register a new user' })
  @ApiResponse({ status: 201, description: 'User successfully created' })
  register(@Body() dto: RegistrationDto) {
    return this.authService.register(dto);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Login user' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        email: { type: 'string' },
        password: { type: 'string' },
      },
    },
  })
  @ApiResponse({ status: 200, description: 'Login successful' })
  async login(@Body() dto: LoginDto) {
    let getService;
    try {
      getService = await this.authService.login(dto.username, dto.password);
      console.info('AuthController.login', {
        username: dto.username,
        token: getService.access_token,
      });
    } catch (error) {
      console.error('AuthController.login error', {
        username: dto.username,
        error: error.message,
      });
      throw error; // Rethrow to let Nest handle the error
    }

    return {
      access_token: getService.access_token,
      refresh_token: getService.refresh_token,
      user: getService.user // Include user data in response
    }; // Return tokens and user data
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Login user' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        refresh_token: { type: 'string' },
      },
    },
  })
  @ApiResponse({ status: 200, description: 'Login successful' })
  async refresh(@Body('refresh_token') refreshToken: string) {
    try {
      const payload = this.jwtService.verify(refreshToken, {
        secret: this.config.get('JWT_REFRESH_TOKEN_SECRET'),
      });

      const newAccessToken = this.jwtService.sign(
        {
          sub: payload.sub,
          username: payload.username,
          role: payload.role,
        },
        {
          secret: this.config.get('JWT_ACCESS_TOKEN_SECRET'),
          expiresIn: this.config.get('JWT_ACCESS_TOKEN_EXPIRES_IN'),
        },
      );

      return { access_token: newAccessToken };
    } catch (err) {
      throw new UnauthorizedException('Refresh token invalid or expired');
    }
  }
}
