// File: src/features/auth/auth.module.ts

import { Module } from '@nestjs/common';
import { RegisterController } from './presentation/register.controller';
import { RegisterService } from './register.service';
import { RegisterUseCase } from './domain/usecase/AuthRegisterUsecase';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { RegisterRepository } from './domain/repository/RegisterRepository';
import { RegisterDatasource } from './data/datasource/RegisterDatasource';
import { PrismaService } from '../../core/services/prisma.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtStrategy } from '../../core/strategy/jwt.strategy';
import { PassportModule } from '@nestjs/passport';
// Import LoginModule dependencies
import { LoginRepository } from '../auth-login/domain/repository/LoginRepository';
import { LoginDatasource } from '../auth-login/data/datasource/LoginDatasource';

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
  controllers: [RegisterController],
  providers: [
    PrismaService,
    RegisterDatasource,
    RegisterRepository,
    {
      provide: 'IRegisterRepository',
      useExisting: RegisterRepository,
    },
    // Add LoginRepository dependencies for RegisterUseCase
    LoginDatasource,
    LoginRepository,
    {
      provide: 'ILoginRepository',
      useExisting: LoginRepository,
    },
    RegisterUseCase,
    RegisterService,
    JwtStrategy,
  ],
  exports: [JwtStrategy, PassportModule],
})
export class RegisterModule {}
