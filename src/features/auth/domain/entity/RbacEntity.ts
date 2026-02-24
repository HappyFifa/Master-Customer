// File: src/features/auth/domain/entity/RbacEntity.ts
// This file defines the RbacEntity class for Role-Based Access Control (RBAC)
// It represents the result of RBAC authorization check

export class RbacEntity {
  constructor(
    public readonly company_id: string,
    public readonly role_id: string,
    public readonly function_id: string,
    public readonly has_access: boolean,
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
    has_access: boolean,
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
      has_access: this.has_access,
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

/**
 * Interface for RBAC feature action from database
 */
export interface RbacFeatureAction {
  action: string;
  feature_id: string;
}

/**
 * Interface for RBAC feature check result from database
 */
export interface RbacFeatureResult {
  features: RbacFeatureAction[];
}

/**
 * Entity class for RBAC feature permissions
 * Represents the available actions/features for a role on a specific function
 */
export class RbacFeatureEntity {
  constructor(
    public readonly company_id: string,
    public readonly role_id: string,
    public readonly function_id: string,
    public readonly features: RbacFeatureAction[],
  ) {}

  /**
   * Static factory method to create RbacFeatureEntity from database result
   * @param company_id - Company identifier
   * @param role_id - Role identifier
   * @param function_id - Function identifier
   * @param features - Array of available features/actions
   * @returns RbacFeatureEntity instance
   */
  static create(
    company_id: string,
    role_id: string,
    function_id: string,
    features: RbacFeatureAction[],
  ): RbacFeatureEntity {
    return new RbacFeatureEntity(company_id, role_id, function_id, features);
  }

  /**
   * Check if a specific action is available
   * @param action - Action to check (e.g., 'add', 'edit', 'delete')
   * @returns boolean indicating if action is available
   */
  hasAction(action: string): boolean {
    return this.features.some((feature) => feature.action === action);
  }

  /**
   * Check if a specific feature/action is available
   * @param feature_id - Feature identifier to check (e.g., 'add', 'edit', 'delete')
   * @returns boolean indicating if feature is available
   */
  hasFeature(feature_id: string): boolean {
    return this.features.some((feature) => feature.feature_id === feature_id);
  }

  /**
   * Get all available actions
   * @returns Array of action names
   */
  getAvailableActions(): string[] {
    return this.features.map((feature) => feature.action);
  }

  /**
   * Get all available feature IDs
   * @returns Array of feature IDs
   */
  getAvailableFeatures(): string[] {
    return this.features.map((feature) => feature.feature_id);
  }

  /**
   * Get feature context information
   * @returns object with feature context
   */
  getFeatureContext() {
    return {
      company_id: this.company_id,
      role_id: this.role_id,
      function_id: this.function_id,
      total_features: this.features.length,
      available_actions: this.getAvailableActions(),
    };
  }
}
