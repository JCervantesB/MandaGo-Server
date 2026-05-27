import { All, Controller, Req, Res, Get } from '@nestjs/common';
import type { Request, Response } from 'express';
import { AuthService } from './auth.service';

/**
 * Archivo: AuthController
 *
 * Propósito:
 * - Exponer las rutas HTTP de autenticación bajo `/api/auth/*` dentro de NestJS.
 *
 * Responsabilidad dentro de la arquitectura:
 * - NestJS usa Express por debajo (Request/Response de Express), mientras que Better Auth
 *   expone un handler compatible con la Web Fetch API (`Request`/`Response` estándar).
 * - Este controlador actúa como “adaptador” (Adapter Pattern): traduce de Express → Web Request,
 *   ejecuta el handler de Better Auth y traduce la respuesta de vuelta a Express.
 *
 * Endpoints típicos (delegados a Better Auth):
 * - POST `/api/auth/sign-in/email`
 * - POST `/api/auth/sign-up/email`
 * - GET  `/api/auth/get-session`
 * - POST `/api/auth/sign-out`
 *
 */

/**
 * Controlador de autenticación.
 *
 * Convierte las peticiones Express a Web Request de better-auth
 * y responde con el resultado. Maneja login, registro, logout,
 * sesión y refresh de tokens según SPEC-001 RF-001 a RF-004.
 */
/**
 * Controlador de autenticación.
 * Convierte las peticiones Express a Web Request de better-auth
 * y responde con el resultado.
 */
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /**
   * Obtiene la sesión actual del usuario incluyendo su rol.
   * Este endpoint es usado por el cliente para determinar la navegación.
   * @param req - Request de Express con headers y cookies
   * @param res - Response de Express con la sesión
   */
  @Get('get-session-with-role')
  async handleGetSessionWithRole(@Req() req: Request, @Res() res: Response) {
    const headers = new Headers();
    for (const [key, value] of Object.entries(req.headers)) {
      if (value) {
        if (Array.isArray(value)) {
          for (const v of value) headers.append(key, v);
        } else {
          headers.set(key, value);
        }
      }
    }

    const session = await this.authService.getSessionWithRole(headers);
    res.json(session);
  }

  @Get('me')
  async getMe(@Req() req: Request, @Res() res: Response) {
    const headers = new Headers();
    for (const [key, value] of Object.entries(req.headers)) {
      if (value) {
        if (Array.isArray(value)) {
          for (const v of value) headers.append(key, v);
        } else {
          headers.set(key, value);
        }
      }
    }

    const user = await this.authService.getMe(headers);
    res.json(user);
  }

  @All('*')
  async handleAuth(@Req() req: Request, @Res() res: Response) {
    const handler = this.authService.getHandler();

    // Reconstruimos el URL completo para que Better Auth pueda resolver rutas,
    // generar redirects (si aplica) y manejar cookies con el contexto correcto.
    const requestUrl = `${req.protocol}://${req.get('host')}${req.originalUrl}`;

    // Convertimos headers Express → Headers Web estándar.
    // Importante: no perder `cookie` ni `set-cookie` en la respuesta.
    const headers = new Headers();
    for (const [key, value] of Object.entries(req.headers)) {
      if (value) {
        if (Array.isArray(value)) {
          for (const v of value) headers.append(key, v);
        } else {
          headers.set(key, value);
        }
      }
    }

    if (!headers.has('origin')) {
      headers.set('origin', `${req.protocol}://${req.get('host')}`);
    }

    // Nota didáctica:
    // - Para GET/HEAD no debemos mandar body.
    // - Para JSON usamos stringify. Si en el futuro se manejan uploads (multipart),
    //   se debe ampliar esta lógica.
    let body: BodyInit | null = null;
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      body = JSON.stringify(req.body);
      headers.set('content-type', 'application/json');
    }

    const webRequest = new Request(requestUrl, {
      method: req.method,
      headers,
      body,
    });

    const webResponse = await handler(webRequest);

    res.status(webResponse.status);

    const webHeaders = webResponse.headers as Headers & {
      getSetCookie?: () => string[];
    };

    const setCookies = webHeaders.getSetCookie?.() ?? [];
    if (setCookies.length > 0) {
      for (const cookie of setCookies) res.append('set-cookie', cookie);
    } else {
      const setCookie = webHeaders.get('set-cookie');
      if (setCookie) res.setHeader('set-cookie', setCookie);
    }

    webHeaders.forEach((value, key) => {
      if (key.toLowerCase() === 'set-cookie') return;
      res.setHeader(key, value);
    });

    const responseBody = await webResponse.text();
    if (responseBody) {
      try {
        res.json(JSON.parse(responseBody));
      } catch {
        res.send(responseBody);
      }
    } else {
      res.end();
    }
  }
}
