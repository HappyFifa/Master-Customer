// File: src/core/guard/roles.guard.ts

import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorator/roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    const { user } = context.switchToHttp().getRequest();
    console.log('RolesGuard - requiredRoles:', requiredRoles);
    console.log('RolesGuard - user:', user);
    console.log('RolesGuard - getRequest:', context.switchToHttp().getRequest());

    if (!requiredRoles) {
      return true;
    }
    const hasRole = requiredRoles.some((role) => user.role?.includes(role));
    // console.log('RolesGuard: hasRole:', hasRole);
    return hasRole;
  }
}
