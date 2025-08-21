// File: src/features/auth/auth.module.ts

import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { FunctionTreeService } from './function-tree.service';
import { RbacService } from './rbac.service';
import { LoginUseCase } from './domain/usecase/AuthLoginUsecase';
import { RegisterUseCase } from './domain/usecase/AuthRegisterUsecase';
import { GetFunctionTreeUsecase } from './domain/usecase/GetFunctionTreeUsecase';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { UserRepository } from './domain/repository/UserRepository';
import { FunctionTreeRepository } from './domain/repository/FunctionTreeRepository';
import { RbacRepository } from './domain/repository/RbacRepository';
import { UserDatasource } from './data/datasource/UserDatasource';
import { FunctionTreeDatasource } from './data/datasource/FunctionTreeDatasource';
import { RbacDatasource } from './data/datasource/RbacDatasource';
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
  controllers: [AuthController],
  providers: [
    PrismaService,
    UserDatasource,
    FunctionTreeDatasource,
    RbacDatasource,
    {
      provide: 'IUserRepository',
      useClass: UserRepository,
    },
    {
      provide: 'IFunctionTreeRepository',
      useClass: FunctionTreeRepository,
    },
    {
      provide: 'IRbacRepository',
      useClass: RbacRepository,
    },
    RegisterUseCase,
    LoginUseCase,
    GetFunctionTreeUsecase,
    AuthService,
    FunctionTreeService,
    RbacService,
    JwtStrategy,
  ],
  exports: [JwtStrategy, PassportModule, RbacService],
})
export class AuthModule { }
