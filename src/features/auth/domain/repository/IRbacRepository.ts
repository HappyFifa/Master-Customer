// File: src/features/auth/domain/repository/IRbacRepository.ts
// Interface for RBAC repository operations

import {
  RbacEntity,
  RbacCheckParams,
  RbacFeatureEntity,
} from '../entity/RbacEntity';

/**
 * Abstract class defining the contract for RBAC repository operations
 * This follows the repository pattern to abstract data access logic
 */
export abstract class IRbacRepository {
  /**
   * Check if a role has access to a specific function within a company
   * @param params - RBAC check parameters containing company_id, role_id, and function_id
   * @returns Promise<RbacEntity> - Entity containing authorization result
   */
  abstract checkRoleAccess(params: RbacCheckParams): Promise<RbacEntity>;

  /**
   * Batch check multiple role-function combinations for a company
   * @param company_id - Company identifier
   * @param role_id - Role identifier
   * @param function_ids - Array of function identifiers to check
   * @returns Promise<RbacEntity[]> - Array of entities containing authorization results
   */
  abstract checkMultipleFunctions(
    company_id: string,
    role_id: string,
    function_ids: string[],
  ): Promise<RbacEntity[]>;

  /**
   * Check if a role has access to any function within a company
   * @param company_id - Company identifier
   * @param role_id - Role identifier
   * @returns Promise<boolean> - True if role has any access, false otherwise
   */
  abstract hasAnyAccess(company_id: string, role_id: string): Promise<boolean>;

  /**
   * Verify if user has permission for specific function
   * This is a convenience method that combines user role lookup with RBAC check
   * @param company_id - Company identifier
   * @param user_id - User identifier
   * @param function_id - Function identifier
   * @returns Promise<boolean> - True if user has access, false otherwise
   */
  abstract verifyUserPermission(
    company_id: string,
    user_id: string,
    function_id: string,
  ): Promise<boolean>;

  /**
   * Get available features/actions for a role on a specific function within a company
   * @param params - RBAC check parameters containing company_id, role_id, and function_id
   * @returns Promise<RbacFeatureEntity> - Entity containing available features/actions
   */
  abstract getRoleFeatures(params: RbacCheckParams): Promise<RbacFeatureEntity>;
}
