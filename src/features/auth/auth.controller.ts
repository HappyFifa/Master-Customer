import { Controller, Post, Body, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBody, ApiResponse } from '@nestjs/swagger';
import { AuthService } from './auth.service';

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
        role: { type: 'string' }
      }
    }
  })
  @ApiResponse({ status: 201, description: 'User successfully created' })
  register(@Body() body: any) {
    return this.authService.register(body.username, body.password, body.role);
  }

  @Post('login')
  @ApiOperation({ summary: 'Login user' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        username: { type: 'string' },
        password: { type: 'string' }
      }
    }
  })
  @ApiResponse({ status: 200, description: 'Login successful' })
  async login(@Body() body: any) {
    return this.authService.login(body.username, body.password);
  }
}