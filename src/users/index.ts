/**
 * Archivo: users/index
 *
 * Propósito:
 * - Re-exportar el módulo, servicio y controlador del dominio de usuarios.
 *
 * Nota didáctica:
 * - Este patrón hace más sencilla la organización de imports en el proyecto.
 */
export { UsersModule } from './users.module';
export { UsersService } from './users.service';
export { UsersController } from './users.controller';
