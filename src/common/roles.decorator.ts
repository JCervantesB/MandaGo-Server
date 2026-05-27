import { SetMetadata } from '@nestjs/common';

export const ROLES_KEY = 'roles';

/**
 * Decorador que especifica los roles permitidos para un endpoint.
 *
 * Uso: @Roles('admin') o @Roles('admin', 'cliente')
 * Debe usarse junto con RolesGuard.
 */
export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);
