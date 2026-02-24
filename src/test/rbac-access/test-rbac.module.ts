import { Module } from '@nestjs/common';
import { TestRbacController } from './test-rbac.controller';
import { AuthModule } from '../../features/auth/auth.module';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';

/**
 * Module untuk testing RBAC access control
 * Module ini menyediakan controller dan dependencies yang diperlukan untuk testing
 */
@Module({
  imports: [
    AuthModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET'),
        signOptions: { expiresIn: '1h' },
      }),
      inject: [ConfigService],
    }),
  ],
  controllers: [TestRbacController],
})
export class TestRbacModule {}
