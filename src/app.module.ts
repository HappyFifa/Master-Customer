import { MiddlewareConsumer, Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { MasterDefectModule } from './features/master-defect/master-defect.module';
import { LoggerMiddleware } from './core/middleware/logger.middleware';

@Module({
  imports: [MasterDefectModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoggerMiddleware).forRoutes('*');
  }
}
