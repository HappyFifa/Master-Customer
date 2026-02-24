// File: src/features/auth/rbac.service.ts
// Service untuk mengelola Role-Based Access Control (RBAC)
// Menyediakan logika bisnis untuk otorisasi dan pemeriksaan izin akses

import {
  Injectable,
  Logger,
  BadRequestException,
  ForbiddenException,
  InternalServerErrorException,
  Inject,
} from '@nestjs/common';
import { IRbacRepository } from './domain/repository/IRbacRepository';
import {
  RbacEntity,
  RbacCheckParams,
  RbacFeatureEntity,
} from './domain/entity/RbacEntity';

/**
 * Service untuk operasi Role-Based Access Control (RBAC)
 * Menyediakan logika bisnis untuk otorisasi dan pemeriksaan izin akses
 *
 * Service ini bertanggung jawab untuk:
 * - Memeriksa akses role terhadap fungsi tertentu
 * - Memverifikasi izin pengguna
 * - Mengotorisasi akses pengguna
 * - Mendapatkan daftar fungsi yang dapat diakses pengguna
 */
@Injectable()
export class RbacService {
  private readonly logger = new Logger(RbacService.name);

  constructor(
    @Inject('IRbacRepository')
    private readonly rbacRepository: IRbacRepository,
  ) {}

  /**
   * Memeriksa apakah sebuah role memiliki akses ke fungsi tertentu dalam perusahaan
   * @param params - Parameter pemeriksaan RBAC
   * @returns Promise<RbacEntity> - Hasil otorisasi
   */
  async checkRoleAccess(params: RbacCheckParams): Promise<RbacEntity> {
    try {
      this.logger.debug('Service: Checking role access', params);
      return await this.rbacRepository.checkRoleAccess(params);
    } catch (error) {
      this.logger.error('Error in checkRoleAccess', {
        params,
        error: error.message,
      });
      throw error;
    }
  }

  /**
   * Memverifikasi apakah pengguna memiliki izin untuk fungsi tertentu
   * @param company_id - Identifikasi perusahaan
   * @param user_id - Identifikasi pengguna
   * @param function_id - Identifikasi fungsi
   * @returns Promise<boolean> - True jika pengguna memiliki akses
   */
  async verifyUserPermission(
    company_id: string,
    user_id: string,
    function_id: string,
  ): Promise<boolean> {
    try {
      this.logger.debug('Service: Verifying user permission', {
        company_id,
        user_id,
        function_id,
      });

      return await this.rbacRepository.verifyUserPermission(
        company_id,
        user_id,
        function_id,
      );
    } catch (error) {
      this.logger.error('Error in verifyUserPermission', {
        company_id,
        user_id,
        function_id,
        error: error.message,
      });
      throw error;
    }
  }

  /**
   * Mengotorisasi akses pengguna ke sebuah fungsi, melempar exception jika ditolak
   * @param company_id - Identifikasi perusahaan
   * @param user_id - Identifikasi pengguna
   * @param function_id - Identifikasi fungsi
   * @throws ForbiddenException - Ketika pengguna tidak memiliki akses
   */
  async authorizeUserAccess(
    company_id: string,
    user_id: string,
    function_id: string,
  ): Promise<void> {
    try {
      this.logger.debug('Service: Authorizing user access', {
        company_id,
        user_id,
        function_id,
      });

      const hasPermission = await this.verifyUserPermission(
        company_id,
        user_id,
        function_id,
      );

      if (!hasPermission) {
        this.logger.warn('Access denied for user', {
          company_id,
          user_id,
          function_id,
        });

        throw new ForbiddenException(
          `Akses ditolak. Pengguna tidak memiliki izin untuk mengakses fungsi: ${function_id}`,
        );
      }

      this.logger.debug('Access authorized for user', {
        company_id,
        user_id,
        function_id,
      });
    } catch (error) {
      if (error instanceof ForbiddenException) {
        throw error;
      }

      this.logger.error('Error in authorizeUserAccess', {
        company_id,
        user_id,
        function_id,
        error: error.message,
      });
      throw error;
    }
  }

  /**
   * Mendapatkan semua fungsi yang dapat diakses oleh pengguna
   * @param company_id - Identifikasi perusahaan
   * @param user_id - Identifikasi pengguna
   * @param function_ids - Array identifikasi fungsi yang akan diperiksa
   * @returns Promise<string[]> - Array ID fungsi yang dapat diakses
   */
  async getUserAccessibleFunctions(
    company_id: string,
    user_id: string,
    function_ids: string[],
  ): Promise<string[]> {
    try {
      this.logger.debug('Service: Getting user accessible functions', {
        company_id,
        user_id,
        function_count: function_ids.length,
      });

      // Menggunakan method repository yang telah ditambahkan
      const accessibleFunctions = await (
        this.rbacRepository as any
      ).getUserAccessibleFunctions(company_id, user_id, function_ids);

      this.logger.debug('User accessible functions retrieved', {
        company_id,
        user_id,
        total_functions: function_ids.length,
        accessible_count: accessibleFunctions.length,
      });

      return accessibleFunctions;
    } catch (error) {
      this.logger.error('Error in getUserAccessibleFunctions', {
        company_id,
        user_id,
        function_ids,
        error: error.message,
      });
      throw error;
    }
  }

  /**
   * Pemeriksaan batch untuk multiple kombinasi role-fungsi
   * @param company_id - Identifikasi perusahaan
   * @param role_id - Identifikasi role
   * @param function_ids - Array identifikasi fungsi
   * @returns Promise<RbacEntity[]> - Array hasil otorisasi
   */
  async checkMultipleFunctions(
    company_id: string,
    role_id: string,
    function_ids: string[],
  ): Promise<RbacEntity[]> {
    try {
      this.logger.debug('Service: Checking multiple functions', {
        company_id,
        role_id,
        function_count: function_ids.length,
      });

      return await this.rbacRepository.checkMultipleFunctions(
        company_id,
        role_id,
        function_ids,
      );
    } catch (error) {
      this.logger.error('Error in checkMultipleFunctions', {
        company_id,
        role_id,
        function_ids,
        error: error.message,
      });
      throw error;
    }
  }

  /**
   * Memeriksa apakah sebuah role memiliki akses apapun dalam perusahaan
   * @param company_id - Identifikasi perusahaan
   * @param role_id - Identifikasi role
   * @returns Promise<boolean> - True jika role memiliki akses
   */
  async hasAnyAccess(company_id: string, role_id: string): Promise<boolean> {
    try {
      this.logger.debug('Service: Checking if role has any access', {
        company_id,
        role_id,
      });

      return await this.rbacRepository.hasAnyAccess(company_id, role_id);
    } catch (error) {
      this.logger.error('Error in hasAnyAccess', {
        company_id,
        role_id,
        error: error.message,
      });
      throw error;
    }
  }

  /**
   * Memvalidasi izin role selama operasi pengguna
   * Ini adalah method utilitas untuk memvalidasi penugasan role
   * @param company_id - Identifikasi perusahaan
   * @param role_id - Identifikasi role yang akan divalidasi
   * @returns Promise<boolean> - True jika role valid dan memiliki izin
   */
  async validateRolePermissions(
    company_id: string,
    role_id: string,
  ): Promise<boolean> {
    try {
      this.logger.debug('Service: Validating role permissions', {
        company_id,
        role_id,
      });

      // Memeriksa apakah role memiliki akses apapun dalam perusahaan
      const hasAccess = await this.hasAnyAccess(company_id, role_id);

      this.logger.debug('Role validation result', {
        company_id,
        role_id,
        is_valid: hasAccess,
      });

      return hasAccess;
    } catch (error) {
      this.logger.error('Error in validateRolePermissions', {
        company_id,
        role_id,
        error: error.message,
      });

      // Untuk tujuan validasi, return false saat error daripada melempar exception
      return false;
    }
  }

  /**
   * Mendapatkan daftar fitur/aksi yang dapat diakses oleh role untuk function tertentu
   * @param params - Parameter pengecekan RBAC berisi company_id, role_id, dan function_id
   * @returns Promise<RbacFeatureEntity> - Entity berisi daftar fitur/aksi yang tersedia
   * @throws BadRequestException - Ketika parameter input tidak valid
   * @throws InternalServerErrorException - Ketika operasi database gagal
   */
  async getRoleFeatures(params: RbacCheckParams): Promise<RbacFeatureEntity> {
    try {
      this.logger.log(
        `Mengambil fitur role untuk company_id: ${params.company_id}, role_id: ${params.role_id}, function_id: ${params.function_id}`,
      );

      const result = await this.rbacRepository.getRoleFeatures(params);

      this.logger.log(
        `Berhasil mengambil ${result.features.length} fitur untuk role`,
      );
      return result;
    } catch (error) {
      this.logger.error(`Error saat mengambil fitur role: ${error.message}`, {
        params,
        error: error.message,
      });

      if (error instanceof BadRequestException) {
        throw error;
      }

      throw new InternalServerErrorException('Gagal mengambil fitur role');
    }
  }
}
