// File: src/features/auth/auth.module.ts

import { Module } from '@nestjs/common';
import { LoginController } from './presentation/login.controller';
import { LoginService } from './login.service';
import { LoginUseCase } from './domain/usecase/AuthLoginUsecase';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { LoginRepository } from './domain/repository/LoginRepository';
import { LoginDatasource } from './data/datasource/LoginDatasource';
import { PrismaService } from '../../core/services/prisma.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtStrategy } from '../../core/strategy/jwt.strategy';
import { PassportModule } from '@nestjs/passport';

@Module({
  imports: [
    ConfigModule,
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (config: ConfigService) => {
        const secret = config.get<string>('JWT_SECRET');
        if (!secret) {
          throw new Error('JWT_SECRET is not defined in environment variables');
        }
        const expiresIn = config.get<string>('JWT_SECRET_EXPIRES_IN');
        console.log('AuthModule: JWT Secret from config:', secret);
        console.log('AuthModule: JWT Expires In from config:', expiresIn);
        return {
          secret,
          signOptions: {
            expiresIn: expiresIn?.replace(/['"]/g, '') || '1h',
          },
        };
      },
    }),
  ],
  controllers: [LoginController],
  providers: [
    PrismaService,
    LoginDatasource,
    {
      provide: 'ILoginRepository',
      useClass: LoginRepository,
    },
    LoginUseCase,
    LoginService,
    JwtStrategy,
  ],
  exports: [JwtStrategy, PassportModule, LoginDatasource], // Export LoginDatasource to be used by other modules
})
export class LoginModule { }
