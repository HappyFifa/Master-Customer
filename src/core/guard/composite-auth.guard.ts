// src/core/guard/composite-auth.guard.ts
// Decorator untuk otorisasi berbasis function_id dengan RBAC
// Menggunakan JWT authentication dan function-based authorization

import { JwtAuthGuard } from './jwt-auth.guard';
import { RolesGuard } from './roles.guard';
import { applyDecorators, UseGuards, SetMetadata } from '@nestjs/common';

// Key untuk menyimpan function_id metadata
export const FUNCTION_ID_KEY = 'function_id';

/**
 * Decorator untuk otorisasi berbasis function_id
 * @param functionId - ID fungsi yang akan diotorisasi (contoh: "master-plan", "master-plan/add")
 * 
 * Contoh penggunaan:
 * - @Auth("master-plan") - untuk akses ke seluruh controller master-plan
 * - @Auth("master-plan/add") - untuk akses ke method add dalam master-plan
 */
export function Auth(functionId: string) {
  return applyDecorators(
    UseGuards(JwtAuthGuard, RolesGuard),
    SetMetadata(FUNCTION_ID_KEY, functionId),
  );
}
