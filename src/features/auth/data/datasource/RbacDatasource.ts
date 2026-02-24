// File: src/features/auth/data/datasource/RbacDatasource.ts
// Kelas datasource untuk mengelola operasi RBAC (Role-Based Access Control)
// Bertanggung jawab untuk mengecek hak akses role terhadap fungsi tertentu dalam perusahaan

import {
  Injectable,
  InternalServerErrorException,
  Logger,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '@/core/services/prisma.service';
import {
  RbacEntity,
  RbacCheckParams,
  RbacCheckResult,
  RbacFeatureEntity,
  RbacFeatureAction,
  RbacFeatureResult,
} from '../../domain/entity/RbacEntity';
import { IRbacDatasource } from './IRbacDatasource';

/**
 * Kelas RbacDatasource - Implementasi datasource untuk sistem RBAC
 *
 * Kelas ini menyediakan metode untuk:
 * - Mengecek akses role terhadap fungsi tertentu
 * - Mengecek multiple fungsi sekaligus untuk performa yang lebih baik
 * - Mengecek apakah role memiliki akses apapun dalam perusahaan
 *
 * Menggunakan PostgreSQL function core.rbac_function untuk validasi akses
 */
@Injectable()
export class RbacDatasource implements IRbacDatasource {
  // Logger untuk mencatat aktivitas dan debugging
  private readonly logger = new Logger(RbacDatasource.name);

  // Injeksi dependency PrismaService untuk akses database
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Mengecek apakah sebuah role memiliki akses ke fungsi tertentu dalam perusahaan
   *
   * @param params - Parameter yang berisi company_id, role_id, dan function_id
   * @returns Promise<RbacEntity> - Entity yang berisi hasil pengecekan akses
   *
   * Menggunakan PostgreSQL function: core.rbac_function(p_company_id, p_role_id, p_function_id)
   * Function ini akan mengembalikan true jika role memiliki akses, false jika tidak
   */
  async checkRoleAccess(params: RbacCheckParams): Promise<RbacEntity> {
    // Validasi input parameter sebelum melakukan pengecekan
    this.validateRbacParams(params);

    const { company_id, role_id, function_id } = params;

    try {
      // Log untuk debugging - mencatat proses pengecekan RBAC
      this.logger.debug('Checking RBAC access', {
        company_id,
        role_id,
        function_id,
      });

      // Memanggil PostgreSQL function core.rbac_function untuk mengecek akses
      // Function ini akan mengembalikan boolean yang menunjukkan apakah role memiliki akses
      const result = (await this.prisma.$queryRawUnsafe(
        `SELECT core.rbac_function($1, $2, $3) as rbac_function`,
        company_id,
        role_id,
        function_id,
      )) as any[];

      // Mengambil hasil dari query, default false jika tidak ada hasil
      const hasAccess = result?.[0]?.rbac_function ?? false;

      // Log hasil pengecekan untuk debugging
      this.logger.debug('RBAC check result', {
        company_id,
        role_id,
        function_id,
        has_access: hasAccess,
      });

      // Membuat dan mengembalikan RbacEntity dengan hasil pengecekan
      return RbacEntity.create(company_id, role_id, function_id, hasAccess);
    } catch (error) {
      // Log error jika terjadi kesalahan database
      this.logger.error('Database error in checkRoleAccess', {
        company_id,
        role_id,
        function_id,
        error: error.message,
        stack: error.stack,
      });

      // Throw exception dengan pesan yang user-friendly
      throw new InternalServerErrorException('Failed to check RBAC access');
    }
  }

  /**
   * Mengecek multiple fungsi sekaligus untuk sebuah role dalam perusahaan
   *
   * Metode ini lebih efisien untuk mengecek banyak fungsi sekaligus
   * karena menggunakan Promise.all untuk eksekusi paralel
   *
   * @param company_id - ID perusahaan
   * @param role_id - ID role yang akan dicek
   * @param function_ids - Array berisi ID fungsi-fungsi yang akan dicek
   * @returns Promise<RbacEntity[]> - Array berisi hasil pengecekan untuk setiap fungsi
   */
  async checkMultipleFunctions(
    company_id: string,
    role_id: string,
    function_ids: string[],
  ): Promise<RbacEntity[]> {
    // Validasi input parameter - memastikan semua parameter valid
    if (
      !company_id ||
      typeof company_id !== 'string' ||
      company_id.trim().length === 0
    ) {
      throw new BadRequestException(
        'Company ID is required and must be a valid string',
      );
    }

    if (
      !role_id ||
      typeof role_id !== 'string' ||
      role_id.trim().length === 0
    ) {
      throw new BadRequestException(
        'Role ID is required and must be a valid string',
      );
    }

    if (!Array.isArray(function_ids) || function_ids.length === 0) {
      throw new BadRequestException('Function IDs must be a non-empty array');
    }

    // Validasi setiap function_id dalam array
    for (const function_id of function_ids) {
      if (
        !function_id ||
        typeof function_id !== 'string' ||
        function_id.trim().length === 0
      ) {
        throw new BadRequestException('All function IDs must be valid strings');
      }
    }

    try {
      // Log proses pengecekan multiple fungsi
      this.logger.debug('Checking multiple RBAC functions', {
        company_id,
        role_id,
        function_count: function_ids.length,
      });

      // Eksekusi multiple pengecekan secara paralel untuk performa yang lebih baik
      // Setiap function_id akan dicek secara bersamaan menggunakan Promise.all
      const checkPromises = function_ids.map((function_id) =>
        this.checkRoleAccess({ company_id, role_id, function_id }),
      );

      // Menunggu semua pengecekan selesai
      const results = await Promise.all(checkPromises);

      // Log hasil pengecekan dengan statistik akses yang diberikan
      this.logger.debug('Multiple RBAC check completed', {
        company_id,
        role_id,
        total_checks: results.length,
        granted_access: results.filter((r) => r.has_access).length,
      });

      return results;
    } catch (error) {
      // Re-throw exception yang sudah dikenal (BadRequest atau InternalServerError)
      if (
        error instanceof BadRequestException ||
        error instanceof InternalServerErrorException
      ) {
        throw error;
      }

      // Log error yang tidak terduga
      this.logger.error('Error in checkMultipleFunctions', {
        company_id,
        role_id,
        function_ids,
        error: error.message,
        stack: error.stack,
      });

      // Throw generic internal server error untuk error yang tidak terduga
      throw new InternalServerErrorException(
        'Failed to check multiple RBAC functions',
      );
    }
  }

  /**
   * Mengecek apakah sebuah role memiliki akses ke fungsi apapun dalam perusahaan
   *
   * Metode utility ini berguna untuk validasi cepat apakah role memiliki
   * setidaknya satu akses dalam perusahaan tanpa perlu mengecek fungsi spesifik
   *
   * @param company_id - ID perusahaan
   * @param role_id - ID role yang akan dicek
   * @returns Promise<boolean> - true jika role memiliki akses, false jika tidak
   */
  async hasAnyAccess(company_id: string, role_id: string): Promise<boolean> {
    // Validasi input parameter
    if (
      !company_id ||
      typeof company_id !== 'string' ||
      company_id.trim().length === 0
    ) {
      throw new BadRequestException(
        'Company ID is required and must be a valid string',
      );
    }

    if (
      !role_id ||
      typeof role_id !== 'string' ||
      role_id.trim().length === 0
    ) {
      throw new BadRequestException(
        'Role ID is required and must be a valid string',
      );
    }

    try {
      // Log proses pengecekan akses umum
      this.logger.debug('Checking if role has any access', {
        company_id,
        role_id,
      });

      // Query untuk mengecek apakah role memiliki record otorisasi apapun
      // Menggunakan EXISTS untuk performa yang lebih baik karena hanya perlu tahu ada/tidak
      const result = (await this.prisma.$queryRawUnsafe(
        `SELECT EXISTS (
          SELECT 1 
          FROM core.tb_m_role_auth ra    
          WHERE ra.role_id = $1
          AND ra.company_id = $2
          LIMIT 1
        ) as has_access`,
        role_id,
        company_id,
      )) as any[];

      // Mengambil hasil query, default false jika tidak ada hasil
      const hasAccess = result?.[0]?.has_access ?? false;

      // Log hasil pengecekan
      this.logger.debug('Role access check result', {
        company_id,
        role_id,
        has_any_access: hasAccess,
      });

      return hasAccess;
    } catch (error) {
      // Log error database
      this.logger.error('Database error in hasAnyAccess', {
        company_id,
        role_id,
        error: error.message,
        stack: error.stack,
      });

      // Throw exception dengan pesan yang user-friendly
      throw new InternalServerErrorException('Failed to check role access');
    }
  }

  /**
   * Mendapatkan daftar feature/action yang dapat diakses oleh role untuk function tertentu
   *
   * @param params - Parameter yang berisi company_id, role_id, dan function_id
   * @returns Promise<RbacFeatureEntity> - Entity yang berisi daftar feature yang dapat diakses
   *
   * Menggunakan PostgreSQL function: core.rbac_feature(p_company_id, p_role_id, p_function_id)
   * Function ini akan mengembalikan JSONB array berisi action dan feature_id
   */
  async getRoleFeatures(params: RbacCheckParams): Promise<RbacFeatureEntity> {
    // Validasi input parameter sebelum melakukan pengecekan
    this.validateRbacParams(params);

    const { company_id, role_id, function_id } = params;

    try {
      // Log untuk debugging - mencatat proses pengecekan RBAC feature
      this.logger.debug('Getting RBAC features', {
        company_id,
        role_id,
        function_id,
      });

      // Memanggil PostgreSQL function core.rbac_feature untuk mendapatkan daftar feature
      // Function ini akan mengembalikan JSONB array berisi action dan feature_id
      const result = (await this.prisma.$queryRawUnsafe(
        `SELECT core.rbac_feature($1, $2, $3) as features`,
        company_id,
        role_id,
        function_id,
      )) as any[];

      // Mengambil hasil dari query, default empty array jika tidak ada hasil
      const features: RbacFeatureAction[] = result?.[0]?.features || [];

      // Log hasil pengecekan untuk debugging
      this.logger.debug('RBAC features result', {
        company_id,
        role_id,
        function_id,
        features_count: features.length,
        features,
      });

      // Membuat dan mengembalikan RbacFeatureEntity dengan hasil pengecekan
      return RbacFeatureEntity.create(
        company_id,
        role_id,
        function_id,
        features,
      );
    } catch (error) {
      // Log error jika terjadi kesalahan database
      this.logger.error('Database error in getRoleFeatures', {
        company_id,
        role_id,
        function_id,
        error: error.message,
        stack: error.stack,
      });

      // Throw exception dengan pesan yang user-friendly
      throw new InternalServerErrorException('Failed to get RBAC features');
    }
  }

  /**
   * Metode private untuk validasi parameter RBAC
   *
   * Memastikan semua parameter yang diperlukan ada dan memiliki format yang benar
   * Akan throw BadRequestException jika ada parameter yang tidak valid
   *
   * @param params - Parameter RBAC yang akan divalidasi
   */
  private validateRbacParams(params: RbacCheckParams): void {
    const { company_id, role_id, function_id } = params;

    // Validasi company_id - harus ada, bertipe string, dan tidak kosong
    if (
      !company_id ||
      typeof company_id !== 'string' ||
      company_id.trim().length === 0
    ) {
      throw new BadRequestException(
        'Company ID is required and must be a valid string',
      );
    }

    // Validasi role_id - harus ada, bertipe string, dan tidak kosong
    if (
      !role_id ||
      typeof role_id !== 'string' ||
      role_id.trim().length === 0
    ) {
      throw new BadRequestException(
        'Role ID is required and must be a valid string',
      );
    }

    // Validasi function_id - harus ada, bertipe string, dan tidak kosong
    if (
      !function_id ||
      typeof function_id !== 'string' ||
      function_id.trim().length === 0
    ) {
      throw new BadRequestException(
        'Function ID is required and must be a valid string',
      );
    }
  }
}
