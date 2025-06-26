import { Controller, Get, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Roles } from 'src/core/decorator/roles.decorator';
import { RolesGuard } from 'src/core/guard/roles.guard';

@Controller('test')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class TestController {
  @Get('admin')
//   @Roles('admin')
  getAdminResource() {
    return 'Hanya admin yang bisa lihat ini!';
  }

  @Get('user')
//   @Roles('user', 'admin')
  getUserResource() {
    return 'User & Admin boleh lihat ini!';
  }

  @Get('guest')
  getGuestResource() {
    return 'Bebas diakses siapa saja!';
  }
}