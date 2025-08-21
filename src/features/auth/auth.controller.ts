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
import { ApiTags, ApiOperation, ApiBody, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { FunctionTreeService } from './function-tree.service';
import { LoginDto } from './domain/entity/UserEntity';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { RegistrationDto } from './presentation/dto/RegistrationDto';
import { AuthGuard } from '@nestjs/passport';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly functionTreeService: FunctionTreeService,
    private readonly jwtService: JwtService, // Assuming JwtService is imported from @nestjs/jwt
    private readonly config: ConfigService, // Assuming ConfigService is imported from @nestjs/config
  ) { }

  @Post('register')
  @ApiOperation({ summary: 'Register a new user' })
  @ApiResponse({ status: 201, description: 'User successfully created' })
  register(@Body() dto: RegistrationDto) {
    return this.authService.register(dto).catch((error) => {
      // Tangani error agar response sesuai dengan ekspektasi E2E test
      if (error.message === 'Failed to create company. Please contact support if the issue persists.') {
        throw new InternalServerErrorException('Failed to create company. Please contact support if the issue persists.');
      }
      if (error.message === 'Failed to check user email existence') {
        throw new InternalServerErrorException('Failed to check user email existence');
      }
      if (error.message === 'Failed to create company') {
        throw new InternalServerErrorException('Failed to create company');
      }
      throw error;
    });
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Login user' })
  // @ApiBody({
  //   schema: {
  //     type: 'object',
  //     properties: {
  //       username: { type: 'string' },
  //       password: { type: 'string' },
  //     },
  //   },
  // })
  @ApiResponse({
    status: 200,
    description: 'Login successful',
    schema: {
      type: 'object',
      properties: {
        access_token: { type: 'string' },
        refresh_token: { type: 'string' },
        company_id: { type: 'string' },
        user: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            username: { type: 'string' },
            company_id: { type: 'string' },
            // ... add other user properties as needed
          },
        },
      },
    },
  })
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

    // Pastikan company_id ada di root dan di dalam objek user, dan field user sesuai ekspektasi e2e
    const company_id = getService.user?.company_id || getService.company_id;
    // Ambil field user yang diharapkan oleh e2e (user_id, username, company_id, role, email)
    const user = {
      user_id: getService.user?.user_id,
      username: getService.user?.username,
      company_id: company_id,
      role: getService.user?.role,
      email: getService.user?.email,
    };
    return {
      access_token: getService.access_token,
      refresh_token: getService.refresh_token,
      company_id: company_id,
      user: user,
    };
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Refresh token' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        refresh_token: { type: 'string' },
      },
    },
  })
  @ApiResponse({ status: 200, description: 'Token refreshed successfully' })
  async refresh(@Body('refresh_token') refreshToken: string) {
    try {
      return await this.authService.refreshToken(refreshToken);
    } catch (err) {
      throw new UnauthorizedException('Refresh token invalid or expired');
    }
  }

  @Get('me')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Get current user profile' })
  @ApiResponse({ status: 200, description: 'User profile retrieved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getProfile(@Request() req) {
    try {
      return await this.authService.getProfile(req.user.sub);
    } catch (err) {
      throw new UnauthorizedException('Unable to retrieve user profile');
    }
  }

  @Get('function-tree')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Get function tree for navigation menu' })
  @ApiResponse({ 
    status: 200, 
    description: 'Function tree retrieved successfully',
    schema: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          function_id: { type: 'string' },
          function_nm: { type: 'string' },
          function_slug: { type: 'string', nullable: true },
          children: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                function_id: { type: 'string' },
                function_nm: { type: 'string' },
                function_slug: { type: 'string', nullable: true }
              }
            }
          }
        }
      }
    }
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async getFunctionTree() {
    try {
      return await this.functionTreeService.getFunctionTree();
    } catch (err) {
      throw new InternalServerErrorException('Unable to retrieve function tree');
    }
  }
}
