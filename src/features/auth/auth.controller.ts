// File: src/features/auth/auth.controller.ts

import { Controller, Post, Body, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBody, ApiResponse } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { CreateUserDto, LoginDto } from './domain/entity/UserEntity';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @ApiOperation({ summary: 'Register a new user' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        username: { type: 'string' },
        password: { type: 'string' },
        role: { type: 'string' },
      },
    },
  })
  @ApiResponse({ status: 201, description: 'User successfully created' })
  register(@Body() dto: CreateUserDto) {
    return this.authService.register(dto.username, dto.password, dto.role);
  }

  @Post('login')
  @ApiOperation({ summary: 'Login user' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        username: { type: 'string' },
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

    return getService; // ✅ return { access_token: '...' }
  }
}
