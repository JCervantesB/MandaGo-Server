import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { AuthService } from '../auth/auth.service';

/**
 * Guardia de sesión que verifica si el usuario tiene una sesión válida.
 *
 * @returns `true` si el usuario tiene una sesión válida, `false` si no.
 */
@Injectable()
export class SessionGuard implements CanActivate {
  constructor(private readonly authService: AuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const headers = new Headers();
    for (const [key, value] of Object.entries(request.headers)) {
      if (value) {
        if (Array.isArray(value)) {
          for (const v of value) headers.append(key, v);
        } else {
          headers.set(key, value as string);
        }
      }
    }
    const session = await this.authService.getSessionWithRole(headers) as { user?: object } | null;
    return !!(session?.user);
  }
}