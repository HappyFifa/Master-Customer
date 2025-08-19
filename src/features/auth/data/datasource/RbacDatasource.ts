// File: src/features/auth/data/datasource/RbacDatasource.ts

import { Injectable, InternalServerErrorException, Logger, BadRequestException } from '@nestjs/common';
import { PrismaService } from '@/core/services/prisma.service';
import { RbacEntity, RbacCheckParams, RbacCheckResult } from '../../domain/entity/RbacEntity';
import { IRbacDatasource } from './IRbacDatasource';

@Injectable()
export class RbacDatasource implements IRbacDatasource {
  private readonly logger = new Logger(RbacDatasource.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Check if a role has access to a specific function within a company
   * Uses PostgreSQL function: core.rbac_function(p_company_id, p_role_id, p_function_id)
   */
  async checkRoleAccess(params: RbacCheckParams): Promise<RbacEntity> {
    // Input validation
    this.validateRbacParams(params);

    const { company_id, role_id, function_id } = params;

    try {
      this.logger.debug('Checking RBAC access', {
        company_id,
        role_id,
        function_id
      });

      // Call PostgreSQL function core.rbac_function
      const result = await this.prisma.$queryRawUnsafe(
        `SELECT core.rbac_function($1, $2, $3) as rbac_function`,
        company_id,
        role_id,
        function_id
      ) as RbacCheckResult[];

      const hasAccess = result?.[0]?.rbac_function ?? false;

      this.logger.debug('RBAC check result', {
        company_id,
        role_id,
        function_id,
        has_access: hasAccess
      });

      return RbacEntity.create(company_id, role_id, function_id, hasAccess);
    } catch (error) {
      this.logger.error('Database error in checkRoleAccess', {
        company_id,
        role_id,
        function_id,
        error: error.message,
        stack: error.stack
      });

      throw new InternalServerErrorException('Failed to check RBAC access');
    }
  }

  /**
   * Batch check multiple role-function combinations for a company
   */
  async checkMultipleFunctions(
    company_id: string,
    role_id: string,
    function_ids: string[]
  ): Promise<RbacEntity[]> {
    // Input validation
    if (!company_id || typeof company_id !== 'string' || company_id.trim().length === 0) {
      throw new BadRequestException('Company ID is required and must be a valid string');
    }

    if (!role_id || typeof role_id !== 'string' || role_id.trim().length === 0) {
      throw new BadRequestException('Role ID is required and must be a valid string');
    }

    if (!Array.isArray(function_ids) || function_ids.length === 0) {
      throw new BadRequestException('Function IDs must be a non-empty array');
    }

    // Validate each function_id
    for (const function_id of function_ids) {
      if (!function_id || typeof function_id !== 'string' || function_id.trim().length === 0) {
        throw new BadRequestException('All function IDs must be valid strings');
      }
    }

    try {
      this.logger.debug('Checking multiple RBAC functions', {
        company_id,
        role_id,
        function_count: function_ids.length
      });

      // Execute multiple checks in parallel for better performance
      const checkPromises = function_ids.map(function_id => 
        this.checkRoleAccess({ company_id, role_id, function_id })
      );

      const results = await Promise.all(checkPromises);

      this.logger.debug('Multiple RBAC check completed', {
        company_id,
        role_id,
        total_checks: results.length,
        granted_access: results.filter(r => r.has_access).length
      });

      return results;
    } catch (error) {
      if (error instanceof BadRequestException || error instanceof InternalServerErrorException) {
        throw error;
      }

      this.logger.error('Error in checkMultipleFunctions', {
        company_id,
        role_id,
        function_ids,
        error: error.message,
        stack: error.stack
      });

      throw new InternalServerErrorException('Failed to check multiple RBAC functions');
    }
  }

  /**
   * Check if a role has access to any function within a company
   * This is a utility method that can be used for quick role validation
   */
  async hasAnyAccess(company_id: string, role_id: string): Promise<boolean> {
    // Input validation
    if (!company_id || typeof company_id !== 'string' || company_id.trim().length === 0) {
      throw new BadRequestException('Company ID is required and must be a valid string');
    }

    if (!role_id || typeof role_id !== 'string' || role_id.trim().length === 0) {
      throw new BadRequestException('Role ID is required and must be a valid string');
    }

    try {
      this.logger.debug('Checking if role has any access', {
        company_id,
        role_id
      });

      // Query to check if role has any authorization records
      const result = await this.prisma.$queryRawUnsafe(
        `SELECT EXISTS (
          SELECT 1 
          FROM core.tb_m_role_auth ra    
          WHERE ra.role_id = $1
          AND ra.company_id = $2
          LIMIT 1
        ) as has_access`,
        role_id,
        company_id
      ) as Array<{ has_access: boolean }>;

      const hasAccess = result?.[0]?.has_access ?? false;

      this.logger.debug('Role access check result', {
        company_id,
        role_id,
        has_any_access: hasAccess
      });

      return hasAccess;
    } catch (error) {
      this.logger.error('Database error in hasAnyAccess', {
        company_id,
        role_id,
        error: error.message,
        stack: error.stack
      });

      throw new InternalServerErrorException('Failed to check role access');
    }
  }

  /**
   * Private method to validate RBAC parameters
   */
  private validateRbacParams(params: RbacCheckParams): void {
    const { company_id, role_id, function_id } = params;

    if (!company_id || typeof company_id !== 'string' || company_id.trim().length === 0) {
      throw new BadRequestException('Company ID is required and must be a valid string');
    }

    if (!role_id || typeof role_id !== 'string' || role_id.trim().length === 0) {
      throw new BadRequestException('Role ID is required and must be a valid string');
    }

    if (!function_id || typeof function_id !== 'string' || function_id.trim().length === 0) {
      throw new BadRequestException('Function ID is required and must be a valid string');
    }
  }
}