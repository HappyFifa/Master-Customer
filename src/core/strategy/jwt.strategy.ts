// File: src/core/strategy/jwt.strategy.ts

import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';


@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly configService: ConfigService) {
    const jwtSecret = configService.get<string>('JWT_ACCESS_TOKEN_SECRET') || configService.get<string>('JWT_SECRET');
    if (!jwtSecret) {
      throw new Error('JWT_ACCESS_TOKEN_SECRET or JWT_SECRET is not defined in environment variables');
    }
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: jwtSecret,
    });
  }

  async validate(payload: any) {
    // Tambahkan logging untuk debugging
    console.log('JWT Strategy validate payload:', payload);
    
    return { 
      userId: payload.sub, 
      sub: payload.sub, 
      username: payload.username || payload.email, // Fallback jika username tidak ada
      email: payload.email,
      role: payload.role 
    };
  }
}
