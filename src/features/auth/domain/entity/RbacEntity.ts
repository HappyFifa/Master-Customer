// File: src/features/auth/domain/entity/RbacEntity.ts
// This file defines the RbacEntity class for Role-Based Access Control (RBAC)
// It represents the result of RBAC authorization check

export class RbacEntity {
  constructor(
    public readonly company_id: string,
    public readonly role_id: string,
    public readonly function_id: string,
    public readonly has_access: boolean
  ) {}

  /**
   * Static factory method to create RbacEntity from authorization check result
   * @param company_id - Company identifier
   * @param role_id - Role identifier
   * @param function_id - Function identifier
   * @param has_access - Whether the role has access to the function
   * @returns RbacEntity instance
   */
  static create(
    company_id: string,
    role_id: string,
    function_id: string,
    has_access: boolean
  ): RbacEntity {
    return new RbacEntity(company_id, role_id, function_id, has_access);
  }

  /**
   * Check if access is granted
   * @returns boolean indicating access permission
   */
  isAccessGranted(): boolean {
    return this.has_access;
  }

  /**
   * Get authorization context information
   * @returns object with authorization context
   */
  getAuthContext() {
    return {
      company_id: this.company_id,
      role_id: this.role_id,
      function_id: this.function_id,
      has_access: this.has_access
    };
  }
}

/**
 * Interface for RBAC check parameters
 */
export interface RbacCheckParams {
  company_id: string;
  role_id: string;
  function_id: string;
}

/**
 * Interface for RBAC check result from database
 */
export interface RbacCheckResult {
  rbac_function: boolean;
}