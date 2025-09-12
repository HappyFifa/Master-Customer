// File: src/app.module.ts

import { MiddlewareConsumer, Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { MulterModule } from '@nestjs/platform-express';

import { AppService } from './app.service';
import { LoggerMiddleware } from './core/middleware/logger.middleware';
import { AuthModule } from './features/auth/auth.module';
import { ConfigModule } from '@nestjs/config';
import { LoginModule } from './features/auth-login/login.module';
import { RegisterModule } from './features/auth-register/register.module';
import { TestMessageModule } from './features/test-message/test-message.module';
import { TestMinioModule } from './features/test-minio/test-minio.module';
import { MasterPlanModule } from './features/master-plan/presentation/master-plan.module';
import { PlantModule } from './features/plant/presentation/plant.module';
import { CustomerModule } from './features/master-customer/presentation/master-customer.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MulterModule.register({
      dest: './uploads', // Directory for temporary file storage
    }),
    RegisterModule,
    LoginModule,
    AuthModule,
    // TestMessageModule, // Temporarily disabled to avoid Redis connection errors
    // TestMinioModule, // Temporarily disabled to avoid MinIO connection errors
    MasterPlanModule,
    PlantModule,
    CustomerModule,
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
