// File: src/features/auth/data/datasource/IRbacDatasource.ts
// Interface for RBAC datasource operations

import {
  RbacEntity,
  RbacCheckParams,
  RbacFeatureEntity,
} from '../../domain/entity/RbacEntity';

/**
 * Interface for RBAC datasource operations
 * Defines contract for accessing RBAC-related data from database
 */
export interface IRbacDatasource {
  /**
   * Check if a role has access to a specific function within a company
   * @param params - RBAC check parameters containing company_id, role_id, and function_id
   * @returns Promise<RbacEntity> - Entity containing authorization result
   * @throws BadRequestException - When input parameters are invalid
   * @throws InternalServerErrorException - When database operation fails
   */
  checkRoleAccess(params: RbacCheckParams): Promise<RbacEntity>;

  /**
   * Batch check multiple role-function combinations for a company
   * @param company_id - Company identifier
   * @param role_id - Role identifier
   * @param function_ids - Array of function identifiers to check
   * @returns Promise<RbacEntity[]> - Array of entities containing authorization results
   * @throws BadRequestException - When input parameters are invalid
   * @throws InternalServerErrorException - When database operation fails
   */
  checkMultipleFunctions(
    company_id: string,
    role_id: string,
    function_ids: string[],
  ): Promise<RbacEntity[]>;

  /**
   * Check if a role has access to any function within a company
   * @param company_id - Company identifier
   * @param role_id - Role identifier
   * @returns Promise<boolean> - True if role has any access, false otherwise
   * @throws BadRequestException - When input parameters are invalid
   * @throws InternalServerErrorException - When database operation fails
   */
  hasAnyAccess(company_id: string, role_id: string): Promise<boolean>;

  /**
   * Get available features/actions for a role on a specific function within a company
   * @param params - RBAC check parameters containing company_id, role_id, and function_id
   * @returns Promise<RbacFeatureEntity> - Entity containing available features/actions
   * @throws BadRequestException - When input parameters are invalid
   * @throws InternalServerErrorException - When database operation fails
   */
  getRoleFeatures(params: RbacCheckParams): Promise<RbacFeatureEntity>;
}
