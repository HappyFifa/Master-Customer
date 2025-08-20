// File: src/core/guard/roles.guard.ts
// Guard untuk mengelola otorisasi berbasis function_id dengan RBAC
// Menggunakan function-based authorization dengan JWT payload

import { CanActivate, ExecutionContext, Injectable, Logger } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { FUNCTION_ID_KEY } from './composite-auth.guard';
import { RbacService } from '../../features/auth/rbac.service';

/**
 * Guard untuk otorisasi berbasis function_id dengan RBAC
 * Menggunakan function-based authorization dengan JWT payload
 * 
 * Cara kerja:
 * 1. Mengambil function_id dari decorator @Auth
 * 2. Mengambil user_id, role_id, dan company_id dari JWT payload
 * 3. Memverifikasi izin menggunakan RbacService
 * 
 * Keuntungan:
 * - Otorisasi granular berbasis fungsi
 * - Integrasi penuh dengan sistem RBAC
 * - Fleksibilitas dalam pengelolaan izin
 */
@Injectable()
export class RolesGuard implements CanActivate {
  private readonly logger = new Logger(RolesGuard.name);

  constructor(
    private reflector: Reflector,
    private rbacService: RbacService
  ) {}

  /**
   * Method utama untuk pengecekan otorisasi
   * @param context - Execution context dari NestJS
   * @returns Promise<boolean> - True jika user memiliki akses
   */
  async canActivate(context: ExecutionContext): Promise<boolean> {
    // Ambil function_id dari decorator @Auth
    const functionId = this.reflector.getAllAndOverride<string>(FUNCTION_ID_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    
    const request = context.switchToHttp().getRequest();
    const { user } = request;
    
    this.logger.debug('RolesGuard - Checking function-based authorization', {
      functionId,
      userId: user?.userId,
      roleId: user?.roleId,
      companyId: user?.companyId
    });

    // Jika tidak ada function_id yang diperlukan, izinkan akses
    if (!functionId) {
      this.logger.debug('No function_id required, access granted');
      return true;
    }

    // Validasi user ada dan memiliki informasi yang diperlukan dari JWT payload
    if (!user || !user.userId || !user.companyId || !user.roleId) {
      this.logger.warn('User information incomplete from JWT payload', { 
        hasUser: !!user,
        hasUserId: !!user?.userId,
        hasCompanyId: !!user?.companyId,
        hasRoleId: !!user?.roleId
      });
      return false;
    }

    try {
      // Pengecekan RBAC function-based menggunakan RbacService
      const hasPermission = await this.checkRbacPermission(
        user.companyId,
        user.userId,
        functionId
      );
      
      if (!hasPermission) {
        this.logger.warn('RBAC function permission denied', {
          companyId: user.companyId,
          userId: user.userId,
          roleId: user.roleId,
          functionId
        });
        return false;
      }

      this.logger.debug('Function-based authorization successful', {
        companyId: user.companyId,
        userId: user.userId,
        functionId
      });
      return true;
      
    } catch (error) {
      this.logger.error('Error during function-based authorization check', {
        error: error.message,
        userId: user?.userId,
        companyId: user?.companyId,
        functionId
      });
      return false;
    }
  }

  /**
   * Pengecekan izin RBAC menggunakan RbacService
   * @param companyId - ID perusahaan dari JWT payload
   * @param userId - ID pengguna dari JWT payload
   * @param functionId - ID fungsi dari decorator @Auth
   * @returns Promise<boolean> - True jika user memiliki izin
   */
  private async checkRbacPermission(
    companyId: string,
    userId: string,
    functionId: string
  ): Promise<boolean> {
    try {
      this.logger.debug('Checking RBAC permission', {
        companyId,
        userId,
        functionId
      });

      const hasPermission = await this.rbacService.verifyUserPermission(
        companyId,
        userId,
        functionId
      );

      this.logger.debug('RBAC permission check result', {
        companyId,
        userId,
        functionId,
        hasPermission
      });

      return hasPermission;
    } catch (error) {
      this.logger.error('Error checking RBAC permission', {
        error: error.message,
        companyId,
        userId,
        functionId
      });
      // Pada error, return false untuk keamanan
      return false;
    }
  }
}
