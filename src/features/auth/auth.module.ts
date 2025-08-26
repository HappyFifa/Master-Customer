// File: src/features/auth/auth.module.ts

import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { FunctionTreeService } from './function-tree.service';
import { RbacService } from './rbac.service';
import { GetFunctionTreeUsecase } from './domain/usecase/GetFunctionTreeUsecase';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { FunctionTreeRepository } from './domain/repository/FunctionTreeRepository';
import { RbacRepository } from './domain/repository/RbacRepository';
import { FunctionTreeDatasource } from './data/datasource/FunctionTreeDatasource';
import { RbacDatasource } from './data/datasource/RbacDatasource';
import { UserDatasource } from './data/datasource/UserDatasource';
import { PrismaService } from '../../core/services/prisma.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtStrategy } from '../../core/strategy/jwt.strategy';
import { PassportModule } from '@nestjs/passport';
import { LoginModule } from '../auth-login/login.module';

@Module({
  imports: [
    ConfigModule,
    PassportModule.register({ defaultStrategy: 'jwt' }),
    LoginModule, // Import LoginModule to access LoginDatasource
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
    FunctionTreeDatasource,
    RbacDatasource,
    UserDatasource,
    {
      provide: 'IFunctionTreeRepository',
      useClass: FunctionTreeRepository,
    },
    {
      provide: 'IRbacRepository',
      useClass: RbacRepository,
    },
    GetFunctionTreeUsecase,
    FunctionTreeService,
    RbacService,
    JwtStrategy,
  ],
  exports: [JwtStrategy, PassportModule, RbacService],
})
export class AuthModule { }
