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
import { FunctionTreeService } from './function-tree.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { AuthGuard } from '@nestjs/passport';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly functionTreeService: FunctionTreeService,
    private readonly jwtService: JwtService, // Assuming JwtService is imported from @nestjs/jwt
    private readonly config: ConfigService, // Assuming ConfigService is imported from @nestjs/config
  ) {}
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
                function_slug: { type: 'string', nullable: true },
              },
            },
          },
        },
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async getFunctionTree() {
    try {
      return await this.functionTreeService.getFunctionTree();
    } catch (err) {
      throw new InternalServerErrorException(
        'Unable to retrieve function tree',
      );
    }
  }
}
