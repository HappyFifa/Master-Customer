// File: src/features/auth/domain/repository/RbacRepository.ts

import {
  Injectable,
  Logger,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { IRbacRepository } from './IRbacRepository';
import { RbacDatasource } from '../../data/datasource/RbacDatasource';
import { UserDatasource } from '../../data/datasource/UserDatasource';
import {
  RbacEntity,
  RbacCheckParams,
  RbacFeatureEntity,
} from '../entity/RbacEntity';

@Injectable()
export class RbacRepository implements IRbacRepository {
  private readonly logger = new Logger(RbacRepository.name);

  constructor(
    private readonly rbacDatasource: RbacDatasource,
    private readonly userDatasource: UserDatasource,
  ) {}

  /**
   * Check if a role has access to a specific function within a company
   */
  async checkRoleAccess(params: RbacCheckParams): Promise<RbacEntity> {
    this.logger.debug('Repository: Checking role access', params);
    return await this.rbacDatasource.checkRoleAccess(params);
  }

  /**
   * Batch check multiple role-function combinations for a company
   */
  async checkMultipleFunctions(
    company_id: string,
    role_id: string,
    function_ids: string[],
  ): Promise<RbacEntity[]> {
    this.logger.debug('Repository: Checking multiple functions', {
      company_id,
      role_id,
      function_count: function_ids.length,
    });

    return await this.rbacDatasource.checkMultipleFunctions(
      company_id,
      role_id,
      function_ids,
    );
  }

  /**
   * Check if a role has access to any function within a company
   */
  async hasAnyAccess(company_id: string, role_id: string): Promise<boolean> {
    this.logger.debug('Repository: Checking if role has any access', {
      company_id,
      role_id,
    });

    return await this.rbacDatasource.hasAnyAccess(company_id, role_id);
  }

  /**
   * Verify if user has permission for specific function
   * This method combines user role lookup with RBAC check
   */
  async verifyUserPermission(
    company_id: string,
    user_id: string,
    function_id: string,
  ): Promise<boolean> {
    // Input validation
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
      !user_id ||
      typeof user_id !== 'string' ||
      user_id.trim().length === 0
    ) {
      throw new BadRequestException(
        'User ID is required and must be a valid string',
      );
    }

    if (
      !function_id ||
      typeof function_id !== 'string' ||
      function_id.trim().length === 0
    ) {
      throw new BadRequestException(
        'Function ID is required and must be a valid string',
      );
    }

    try {
      this.logger.debug('Repository: Verifying user permission', {
        company_id,
        user_id,
        function_id,
      });

      // First, get user information to retrieve role
      const user = await this.userDatasource.findById(user_id);

      if (!user) {
        this.logger.warn('User not found for permission check', {
          company_id,
          user_id,
          function_id,
        });
        return false;
      }

      // Validate that user belongs to the specified company
      if (user.company_id !== company_id) {
        this.logger.warn('User company mismatch in permission check', {
          company_id,
          user_company_id: user.company_id,
          user_id,
          function_id,
        });
        return false;
      }

      // Check RBAC access using user's role
      const rbacResult = await this.rbacDatasource.checkRoleAccess({
        company_id,
        role_id: user.role,
        function_id,
      });

      this.logger.debug('User permission check result', {
        company_id,
        user_id,
        user_role: user.role,
        function_id,
        has_permission: rbacResult.has_access,
      });

      return rbacResult.has_access;
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }

      this.logger.error('Error in verifyUserPermission', {
        company_id,
        user_id,
        function_id,
        error: error.message,
        stack: error.stack,
      });

      throw new InternalServerErrorException(
        'Failed to verify user permission',
      );
    }
  }

  /**
   * Get all accessible functions for a user
   * This is a utility method that can be used to build user menus or feature lists
   */
  async getUserAccessibleFunctions(
    company_id: string,
    user_id: string,
    function_ids: string[],
  ): Promise<string[]> {
    // Input validation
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
      !user_id ||
      typeof user_id !== 'string' ||
      user_id.trim().length === 0
    ) {
      throw new BadRequestException(
        'User ID is required and must be a valid string',
      );
    }

    if (!Array.isArray(function_ids) || function_ids.length === 0) {
      return [];
    }

    try {
      this.logger.debug('Repository: Getting user accessible functions', {
        company_id,
        user_id,
        function_count: function_ids.length,
      });

      // Get user information to retrieve role
      const user = await this.userDatasource.findById(user_id);

      if (!user || user.company_id !== company_id) {
        this.logger.warn('User not found or company mismatch', {
          company_id,
          user_id,
          user_found: !!user,
          user_company_id: user?.company_id,
        });
        return [];
      }

      // Check multiple functions at once
      const rbacResults = await this.rbacDatasource.checkMultipleFunctions(
        company_id,
        user.role,
        function_ids,
      );

      // Filter only accessible functions
      const accessibleFunctions = rbacResults
        .filter((result) => result.has_access)
        .map((result) => result.function_id);

      this.logger.debug('User accessible functions result', {
        company_id,
        user_id,
        user_role: user.role,
        total_functions: function_ids.length,
        accessible_functions: accessibleFunctions.length,
      });

      return accessibleFunctions;
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }

      this.logger.error('Error in getUserAccessibleFunctions', {
        company_id,
        user_id,
        function_ids,
        error: error.message,
        stack: error.stack,
      });

      throw new InternalServerErrorException(
        'Failed to get user accessible functions',
      );
    }
  }

  /**
   * Get available features/actions for a role on a specific function within a company
   */
  async getRoleFeatures(params: RbacCheckParams): Promise<RbacFeatureEntity> {
    this.logger.debug('Repository: Getting role features', params);
    return await this.rbacDatasource.getRoleFeatures(params);
  }
}
