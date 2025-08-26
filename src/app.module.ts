// File: src/app.module.ts

import { MiddlewareConsumer, Module } from '@nestjs/common';
import { AppController } from './app.controller';

import { AppService } from './app.service';
import { LoggerMiddleware } from './core/middleware/logger.middleware';
import { AuthModule } from './features/auth/auth.module';
import { ConfigModule } from '@nestjs/config';
import { LoginModule } from './features/auth-login/login.module';
import {RegisterModule} from './features/auth-register/register.module';
import { TestMessageModule } from './features/test-message/test-message.module';
import { TestMinioModule } from './features/test-minio/test-minio.module';
import { MasterPlanModule } from './features/master-plan/presentation/master-plan.module';
import { PlantModule } from './features/plant/presentation/plant.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    RegisterModule,
    LoginModule,
    AuthModule,
    TestMessageModule,
    TestMinioModule,
    MasterPlanModule,
    PlantModule
    // ,TestModule
    ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoggerMiddleware).forRoutes('*');
  }
}
