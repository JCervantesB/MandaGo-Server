/**
 * Archivo: auth/index
 *
 * Propósito:
 * - Re-exportar elementos públicos del dominio de autenticación.
 *
 * Nota didáctica:
 * - Facilita imports y mantiene una API interna limpia del módulo.
 */
export { AuthModule } from './auth.module';
export { AuthService } from './auth.service';
export { AuthController } from './auth.controller';
