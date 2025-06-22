import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { MasterDefectModule } from './features/master-defect/master-defect.module';

@Module({
  imports: [MasterDefectModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
