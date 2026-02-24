import {
  Controller,
  Get,
  Post,
  Delete,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { Auth } from '../../core/guard/composite-auth.guard';

/**
 * Test controller untuk menguji RBAC access control
 * Controller ini dibuat khusus untuk testing skenario akses yang tidak terdaftar
 */
@ApiTags('RBAC Test')
@Controller('test-rbac')
export class TestRbacController {
  /**
   * Endpoint tanpa @Auth decorator - seharusnya bisa diakses tanpa otorisasi
   */
  @Get('public')
  @ApiOperation({ summary: 'Public endpoint without authentication' })
  @ApiResponse({ status: 200, description: 'Success' })
  getPublicEndpoint(): { message: string } {
    return { message: 'This is a public endpoint' };
  }

  /**
   * Endpoint dengan @Auth('admin') - hanya admin yang bisa akses
   */
  @ApiBearerAuth('access-token')
  @Auth('admin')
  @Get('admin-only')
  @ApiOperation({ summary: 'Admin only endpoint' })
  @ApiResponse({ status: 200, description: 'Success' })
  @ApiResponse({ status: 403, description: 'Forbidden - Access denied' })
  getAdminOnlyEndpoint(): { message: string } {
    return { message: 'This endpoint requires admin access' };
  }

  /**
   * Endpoint dengan @Auth('staff') - hanya staff yang bisa akses
   */
  @ApiBearerAuth('access-token')
  @Auth('staff')
  @Post('staff-only')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Staff only endpoint' })
  @ApiResponse({ status: 200, description: 'Success' })
  @ApiResponse({ status: 403, description: 'Forbidden - Access denied' })
  postStaffOnlyEndpoint(): { message: string } {
    return { message: 'This endpoint requires staff access' };
  }

  /**
   * Endpoint dengan @Auth('non-existent-function') - function_id yang tidak terdaftar
   */
  @ApiBearerAuth('access-token')
  @Auth('non-existent-function')
  @Delete('non-existent')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Endpoint with non-existent function_id' })
  @ApiResponse({ status: 204, description: 'No Content' })
  @ApiResponse({ status: 403, description: 'Forbidden - Access denied' })
  deleteNonExistentFunction(): void {
    // This should never be reached due to RBAC denial
  }

  /**
   * Endpoint dengan @Auth('master-plan/delete') - kombinasi controller/method
   */
  @ApiBearerAuth('access-token')
  @Auth('master-plan/delete')
  @Delete('master-plan-delete')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Endpoint with controller/method function_id' })
  @ApiResponse({ status: 204, description: 'No Content' })
  @ApiResponse({ status: 403, description: 'Forbidden - Access denied' })
  deleteMasterPlanFunction(): void {
    // This should be denied if user doesn't have master-plan/delete permission
  }

  /**
   * Endpoint dengan @Auth('viewer-allowed') - function yang seharusnya bisa diakses viewer
   */
  @ApiBearerAuth('access-token')
  @Auth('viewer-allowed')
  @Get('viewer-allowed')
  @ApiOperation({ summary: 'Endpoint that should be accessible to viewers' })
  @ApiResponse({ status: 200, description: 'Success' })
  @ApiResponse({ status: 403, description: 'Forbidden - Access denied' })
  getViewerAllowedEndpoint(): { message: string } {
    return { message: 'This endpoint should be accessible to viewers' };
  }
}
