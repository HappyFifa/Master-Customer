// File: src/features/auth/rbac.service.ts

import { Injectable, Logger, BadRequestException, ForbiddenException, InternalServerErrorException, Inject } from '@nestjs/common';
import { IRbacRepository } from './domain/repository/IRbacRepository';
import { RbacEntity, RbacCheckParams } from './domain/entity/RbacEntity';

/**
 * Service for Role-Based Access Control (RBAC) operations
 * Provides business logic for authorization and permission checking
 */
@Injectable()
export class RbacService {
  private readonly logger = new Logger(RbacService.name);

  constructor(
    @Inject('IRbacRepository')
    private readonly rbacRepository: IRbacRepository
  ) {}

  /**
   * Check if a role has access to a specific function within a company
   * @param params - RBAC check parameters
   * @returns Promise<RbacEntity> - Authorization result
   */
  async checkRoleAccess(params: RbacCheckParams): Promise<RbacEntity> {
    try {
      this.logger.debug('Service: Checking role access', params);
      return await this.rbacRepository.checkRoleAccess(params);
    } catch (error) {
      this.logger.error('Error in checkRoleAccess', {
        params,
        error: error.message
      });
      throw error;
    }
  }

  /**
   * Verify if user has permission for specific function
   * @param company_id - Company identifier
   * @param user_id - User identifier
   * @param function_id - Function identifier
   * @returns Promise<boolean> - True if user has access
   */
  async verifyUserPermission(
    company_id: string,
    user_id: string,
    function_id: string
  ): Promise<boolean> {
    try {
      this.logger.debug('Service: Verifying user permission', {
        company_id,
        user_id,
        function_id
      });

      return await this.rbacRepository.verifyUserPermission(
        company_id,
        user_id,
        function_id
      );
    } catch (error) {
      this.logger.error('Error in verifyUserPermission', {
        company_id,
        user_id,
        function_id,
        error: error.message
      });
      throw error;
    }
  }

  /**
   * Authorize user access to a function, throwing exception if denied
   * @param company_id - Company identifier
   * @param user_id - User identifier
   * @param function_id - Function identifier
   * @throws ForbiddenException - When user doesn't have access
   */
  async authorizeUserAccess(
    company_id: string,
    user_id: string,
    function_id: string
  ): Promise<void> {
    try {
      this.logger.debug('Service: Authorizing user access', {
        company_id,
        user_id,
        function_id
      });

      const hasPermission = await this.verifyUserPermission(
        company_id,
        user_id,
        function_id
      );

      if (!hasPermission) {
        this.logger.warn('Access denied for user', {
          company_id,
          user_id,
          function_id
        });
        
        throw new ForbiddenException(
          `Access denied. User does not have permission to access function: ${function_id}`
        );
      }

      this.logger.debug('Access authorized for user', {
        company_id,
        user_id,
        function_id
      });
    } catch (error) {
      if (error instanceof ForbiddenException) {
        throw error;
      }

      this.logger.error('Error in authorizeUserAccess', {
        company_id,
        user_id,
        function_id,
        error: error.message
      });
      throw error;
    }
  }

  /**
   * Get all accessible functions for a user
   * @param company_id - Company identifier
   * @param user_id - User identifier
   * @param function_ids - Array of function identifiers to check
   * @returns Promise<string[]> - Array of accessible function IDs
   */
  async getUserAccessibleFunctions(
    company_id: string,
    user_id: string,
    function_ids: string[]
  ): Promise<string[]> {
    try {
      this.logger.debug('Service: Getting user accessible functions', {
        company_id,
        user_id,
        function_count: function_ids.length
      });

      // Use the repository method that was added
      const accessibleFunctions = await (this.rbacRepository as any).getUserAccessibleFunctions(
        company_id,
        user_id,
        function_ids
      );

      this.logger.debug('User accessible functions retrieved', {
        company_id,
        user_id,
        total_functions: function_ids.length,
        accessible_count: accessibleFunctions.length
      });

      return accessibleFunctions;
    } catch (error) {
      this.logger.error('Error in getUserAccessibleFunctions', {
        company_id,
        user_id,
        function_ids,
        error: error.message
      });
      throw error;
    }
  }

  /**
   * Batch check multiple role-function combinations
   * @param company_id - Company identifier
   * @param role_id - Role identifier
   * @param function_ids - Array of function identifiers
   * @returns Promise<RbacEntity[]> - Array of authorization results
   */
  async checkMultipleFunctions(
    company_id: string,
    role_id: string,
    function_ids: string[]
  ): Promise<RbacEntity[]> {
    try {
      this.logger.debug('Service: Checking multiple functions', {
        company_id,
        role_id,
        function_count: function_ids.length
      });

      return await this.rbacRepository.checkMultipleFunctions(
        company_id,
        role_id,
        function_ids
      );
    } catch (error) {
      this.logger.error('Error in checkMultipleFunctions', {
        company_id,
        role_id,
        function_ids,
        error: error.message
      });
      throw error;
    }
  }

  /**
   * Check if a role has any access within a company
   * @param company_id - Company identifier
   * @param role_id - Role identifier
   * @returns Promise<boolean> - True if role has any access
   */
  async hasAnyAccess(company_id: string, role_id: string): Promise<boolean> {
    try {
      this.logger.debug('Service: Checking if role has any access', {
        company_id,
        role_id
      });

      return await this.rbacRepository.hasAnyAccess(company_id, role_id);
    } catch (error) {
      this.logger.error('Error in hasAnyAccess', {
        company_id,
        role_id,
        error: error.message
      });
      throw error;
    }
  }

  /**
   * Validate role permissions during user operations
   * This is a utility method for validating role assignments
   * @param company_id - Company identifier
   * @param role_id - Role identifier to validate
   * @returns Promise<boolean> - True if role is valid and has permissions
   */
  async validateRolePermissions(company_id: string, role_id: string): Promise<boolean> {
    try {
      this.logger.debug('Service: Validating role permissions', {
        company_id,
        role_id
      });

      // Check if role has any access in the company
      const hasAccess = await this.hasAnyAccess(company_id, role_id);

      this.logger.debug('Role validation result', {
        company_id,
        role_id,
        is_valid: hasAccess
      });

      return hasAccess;
    } catch (error) {
      this.logger.error('Error in validateRolePermissions', {
        company_id,
        role_id,
        error: error.message
      });
      
      // For validation purposes, return false on error rather than throwing
      return false;
    }
  }
}