import {
  IsEmail,
  IsNotEmpty,
  IsString,
  IsIn,
  IsOptional,
  MinLength,
} from 'class-validator';

/**
 * Archivo: auth.dto
 *
 * Propósito:
 * - Definir DTOs (Data Transfer Objects) para validar payloads de autenticación
 *   y alta de usuarios.
 *
 * Responsabilidad dentro de la arquitectura:
 * - NestJS usa `ValidationPipe` para validar el body contra DTOs decorados con
 *   `class-validator`. Esto evita lógica manual y centraliza las reglas de entrada.
 *
 * Nota didáctica:
 * - Los DTOs pertenecen a la “capa de transporte” (HTTP). No deben contener lógica
 *   de negocio; sólo reglas de forma (shape) y validación básica.
 */

/**
 * DTO para registro de usuarios en la App Operativa (SPEC-002 RF-003, RF-004).
 *
 * Ejemplo (cliente):
 * ```json
 * {
 *   "email": "cliente@mandago.com",
 *   "password": "password_seguro_123",
 *   "name": "Juan Pérez",
 *   "phone": "5555555555",
 *   "address": "Calle 123, CDMX",
 *   "role": "cliente"
 * }
 * ```
 */
export class RegisterDto {
  /**
   * Correo electrónico del usuario.
   */
  @IsEmail()
  @IsNotEmpty()
  email: string;

  /**
   * Contraseña del usuario (mínimo 8 caracteres).
   */
  @IsString()
  @MinLength(8)
  @IsNotEmpty()
  password: string;

  /**
   * Nombre completo del usuario.
   */
  @IsString()
  @IsNotEmpty()
  name: string;

  /**
   * Teléfono del usuario (opcional).
   */
  @IsString()
  @IsOptional()
  phone?: string;

  /**
   * Dirección del usuario (opcional).
   */
  @IsString()
  @IsOptional()
  address?: string;

  /**
   * Rol seleccionado durante registro público.
   */
  @IsIn(['cliente', 'repartidor'])
  @IsNotEmpty()
  role: 'cliente' | 'repartidor';
}

/**
 * DTO para login con email y password (SPEC-001 RF-001).
 *
 * Ejemplo:
 * ```json
 * { "email": "admin@mandago.com", "password": "admin123" }
 * ```
 */
export class LoginDto {
  /**
   * Correo electrónico del usuario.
   */
  @IsEmail()
  @IsNotEmpty()
  email: string;

  /**
   * Contraseña del usuario.
   */
  @IsString()
  @IsNotEmpty()
  password: string;
}

/**
 * DTO para crear usuario desde App Administrativa (SPEC-002 RF-001, RF-002).
 *
 * Nota didáctica:
 * - En la creación administrativa suele generarse una contraseña temporal o invitación.
 * - Este DTO define los campos mínimos de identificación y contacto.
 */
export class CreateUserDto {
  /**
   * Correo electrónico del usuario.
   */
  @IsEmail()
  @IsNotEmpty()
  email: string;

  /**
   * Nombre completo del usuario.
   */
  @IsString()
  @IsNotEmpty()
  name: string;

  /**
   * Teléfono del usuario (opcional).
   */
  @IsString()
  @IsOptional()
  phone?: string;

  /**
   * Dirección del usuario (opcional).
   */
  @IsString()
  @IsOptional()
  address?: string;

  /**
   * Rol del usuario creado desde administración.
   */
  @IsIn(['cliente', 'repartidor'])
  @IsNotEmpty()
  role: 'cliente' | 'repartidor';
}
