// File: src/app.module.ts

import { MiddlewareConsumer, Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
// import { MasterDefectModule } from './features/master-defect/master-defect.module';
import { LoggerMiddleware } from './core/middleware/logger.middleware';
// import { TestModule } from './features/test/test.module';
import { AuthModule } from './features/auth/auth.module';
import { ConfigModule } from '@nestjs/config';
import { TestMessageModule } from './features/test-message/test-message.module';
import { TestMinioModule } from './features/test-minio/test-minio.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    AuthModule,
    // MasterDefectModule,
    TestMessageModule,
    TestMinioModule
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
