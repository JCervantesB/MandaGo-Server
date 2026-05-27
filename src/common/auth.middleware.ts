import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { auth } from '../auth/better-auth.instance';

/**
 * Archivo: AuthMiddleware
 *
 * Propósito:
 * - Hacer que la sesión de Better Auth esté disponible en el pipeline de NestJS
 *   (Guards, interceptors y controladores).
 *
 * Responsabilidad dentro de la arquitectura:
 * - Better Auth almacena/lee sesión desde cookies/headers.
 * - NestJS no “conoce” automáticamente esa sesión, así que este middleware la
 *   consulta y la adjunta al request.
 *
 * Nota didáctica:
 * - Sin este middleware, un guard como RolesGuard no tendría un lugar estándar
 *   desde donde leer el rol del usuario (porque Express no trae `req.session`
 *   por defecto).
 */

/**
 * Extensión mínima del request para exponer sesión/usuario al resto del pipeline.
 *
 * Se usa `unknown` a propósito:
 * - Better Auth define un shape de sesión propio.
 * - Mantenerlo como `unknown` evita acoplar tipos internos a todo el backend.
 * - Las capas que consumen estos valores (p. ej. RolesGuard) deben validar/leer
 *   defensivamente.
 */
type RequestWithAuth = Request & {
  session?: unknown;
  user?: unknown;
};

/**
 * Middleware que integra la sesión de better-auth con NestJS.
 *
 * Extrae la sesión de la petición y la adjunta al objeto request
 * para que esté disponible en Guards, Decoradores y Controladores.
 *
 * Según SPEC-001 y SPEC-003.
 */
@Injectable()
export class AuthMiddleware implements NestMiddleware {
  /**
   * Middleware principal.
   *
   * @param req Request de Express.
   * @param _res Response (no se utiliza; el middleware no responde).
   * @param next Continuación del pipeline.
   * @returns void
   *
   * Errores:
   * - Si Better Auth falla al resolver la sesión (por ejemplo, por DB caída),
   *   la excepción se propagará al filtro global y retornará un error 5xx.
   *
   * Nota didáctica:
   * - Se reconstruye `Headers` porque Better Auth opera con Web Fetch API.
   * - Preservar el header `cookie` es esencial para que la sesión funcione.
   */
  async use(req: Request, _res: Response, next: NextFunction) {
    const headers = new Headers();
    for (const [key, value] of Object.entries(req.headers)) {
      if (!value) continue;
      if (Array.isArray(value)) {
        for (const v of value) headers.append(key, v);
      } else {
        headers.set(key, value);
      }
    }

    const session = await auth.api.getSession({ headers });

    if (session) {
      const reqWithAuth = req as RequestWithAuth;
      reqWithAuth.session = session;
      reqWithAuth.user = session.user;
    }

    next();
  }
}
