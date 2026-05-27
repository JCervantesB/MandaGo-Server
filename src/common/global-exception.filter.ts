import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

/**
 * Archivo: GlobalExceptionFilter
 *
 * Propósito:
 * - Estandarizar el formato de error HTTP para toda la API.
 *
 * Responsabilidad dentro de la arquitectura:
 * - Se registra como filtro global en [main.ts](mandago/server/src/main.ts).
 * - Intercepta excepciones no manejadas en controladores/guards/middlewares y genera una
 *   respuesta JSON consistente para el cliente.
 *
 */
@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  /**
   * Método requerido por `ExceptionFilter`.
   *
   * @param exception Excepción capturada (puede ser de cualquier tipo).
   * @param host Contexto de NestJS (HTTP en este proyecto).
   * @returns void (escribe la respuesta HTTP).
   *
   * Comportamiento:
   * - Si es `HttpException`, respeta el status code y extrae un mensaje legible.
   * - Si es un `Error` genérico, registra stack y responde 500.
   *
   * Ejemplo de respuesta:
   * ```json
   * {
   *   "statusCode": 401,
   *   "message": "No se encontró una sesión activa",
   *   "timestamp": "2026-05-05T00:00:00.000Z",
   *   "path": "/api/users"
   * }
   * ```
   */
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Error interno del servidor';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();
      // Nota didáctica:
      // - `getResponse()` puede ser string o un objeto con campos arbitrarios.
      // - Normalizamos a un string para tener consistencia en el contrato con el cliente.
      message =
        typeof exceptionResponse === 'string'
          ? exceptionResponse
          : (
              exceptionResponse as Record<string, unknown>
            ).message?.toString() || exception.message;
    } else if (exception instanceof Error) {
      this.logger.error(
        `Unhandled error: ${exception.message}`,
        exception.stack,
      );
    }

    response.status(status).json({
      statusCode: status,
      message,
      timestamp: new Date().toISOString(),
      path: request.url,
    });
  }
}
