import { Module } from "@nestjs/common";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { LoginUseCase } from "./domain/usecase/login.usecase";
import { RegisterUseCase } from "./domain/usecase/register.usecase";
import { JwtService } from "@nestjs/jwt";


@Module({
  controllers: [AuthController],
  providers: [JwtService,AuthService,
    RegisterUseCase,
    LoginUseCase
  ],
  exports: [],
})
export class AuthModule {}