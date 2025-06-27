import { Module } from "@nestjs/common";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { LoginUseCase } from "./domain/usecase/AuthLoginUsecase";
import { RegisterUseCase } from "./domain/usecase/AuthRegisterUsecase";
import { JwtService } from "@nestjs/jwt";
import { UserRepository } from "./domain/repository/UserRepository";
import { UserDatasource } from "./data/datasource/UserDatasource";
import { PrismaService } from "src/core/services/prisma.service";


@Module({
  controllers: [AuthController],
  providers: [
    PrismaService,
    JwtService,
    UserDatasource,
    {
      provide: 'IUserRepository',
      useClass: UserRepository,
    },
    RegisterUseCase,
    LoginUseCase,
    AuthService,
  ],
  exports: [],
})
export class AuthModule { }