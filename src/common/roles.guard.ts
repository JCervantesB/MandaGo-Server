import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { eq } from 'drizzle-orm';
import { db } from '../db';
import { user } from '../db/schema';
import { ROLES_KEY } from './roles.decorator';

/**
 * Archivo: RolesGuard
 *
 * Propósito:
 * - Proteger rutas HTTP en NestJS verificando el rol del usuario autenticado.
 *
 * Responsabilidad dentro de la arquitectura:
 * - Este guard es la “capa de autorización” (authorization) por rol, alineada a
 *   [SPEC-003](mandago/docs/specs-mandago.md#L336-L419).
 * - Trabaja en conjunto con:
 *   - El decorador [@Roles](mandago/server/src/common/roles.decorator.ts) (define roles requeridos).
 *   - El middleware de sesión [AuthMiddleware](mandago/server/src/common/auth.middleware.ts)
 *     (adjunta la sesión al request).
 *
 * Nota didáctica:
 * - Autenticación (Auth) responde “¿quién eres?”.
 * - Autorización (RolesGuard) responde “¿qué puedes hacer?”.
 */

/**
 * Guard que restringe el acceso a endpoints según el rol del usuario.
 *
 * Lee el rol del objeto request (establecido por better-auth en la sesión)
 * y lo compara con los roles requeridos definidos por el decorador @Roles().
 *
 * Según SPEC-003 - Roles y Permisos.
 */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  /**
   * Determina si la ejecución del endpoint está autorizada.
   *
   * @param context Contexto de ejecución de NestJS (HTTP en este caso).
   * @returns `true` si el usuario tiene un rol permitido para el handler; de lo contrario lanza excepción.
   *
   * @throws UnauthorizedException Si no existe una sesión activa en la petición.
   * @throws ForbiddenException Si el usuario no tiene rol o si el rol no coincide con los permitidos.
   *
   * Ejemplo de uso (en un controlador):
   * ```ts
   * @UseGuards(RolesGuard)
   * @Roles('admin')
   * @Get()
   * findAll() { ... }
   * ```
   */
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    // El middleware adjunta la sesión al request (ver AuthMiddleware). Si no está,
    // tratamos de leer alternativas comunes para evitar acoplarse a un solo shape.
    /* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access */
    const request = context.switchToHttp().getRequest();
    const session = request.session || request.user;
    let userRole: string | undefined = session?.user?.role || session?.role;
    const userId: string | undefined =
      session?.user?.id || session?.id || request?.user?.id;
    /* eslint-enable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access */

    if (!session) {
      throw new UnauthorizedException('No se encontró una sesión activa');
    }

    // Fallback:
    // Better Auth no siempre incluye campos personalizados (como `role`) en el objeto session.user.
    // Para evitar bloquear flows iniciales (p. ej. registro móvil), se consulta la DB cuando falta el rol.
    if (!userRole && userId) {
      const [row] = await db
        .select({ role: user.role })
        .from(user)
        .where(eq(user.id, userId));
      userRole = row?.role ?? undefined;
    }

    if (!userRole) {
      throw new ForbiddenException('El usuario no tiene un rol asignado');
    }

    const hasRole = requiredRoles.includes(userRole);
    if (!hasRole) {
      throw new ForbiddenException(
        `Se requiere uno de los siguientes roles: ${requiredRoles.join(', ')}`,
      );
    }

    return true;
  }
}
