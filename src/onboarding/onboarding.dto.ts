import {
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

/**
 * Archivo: onboarding.dto
 *
 * Propósito:
 * - Definir DTOs del flujo de onboarding/registro de la app operativa (Fase 11.2).
 *
 * Referencias:
 * - SPEC-002: Gestión de Usuarios (registro público)
 * - Fase 11.2: Auth móvil
 */
export class OnboardingSetupDto {
  /**
   * Rol seleccionado para la cuenta.
   *
   * Nota:
   * - En esta fase se permite `cliente` o `repartidor`. `admin` se gestiona solo por app administrativa.
   */
  @IsIn(['cliente', 'repartidor'])
  role: 'cliente' | 'repartidor';

  /**
   * Teléfono móvil (10 dígitos).
   */
  @IsString()
  @IsNotEmpty()
  @Matches(/^\d{10}$/)
  phone: string;

  /**
   * Nombre completo (mínimo 3 caracteres).
   *
   * Nota:
   * - Better Auth guarda `name` en el registro; este campo permite sincronizarlo con consistencia.
   */
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  name: string;
}

export class OnboardingCompleteClientDto {
  /**
   * Calle del cliente.
   */
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  street: string;

  /**
   * Número exterior (opcional).
   */
  @IsString()
  @IsOptional()
  streetNumber?: string;

  /**
   * Código postal (5 dígitos).
   */
  @IsString()
  @IsNotEmpty()
  @Matches(/^\d{5}$/)
  postalCode: string;

  /**
   * Colonia.
   */
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  colony: string;

  /**
   * Ciudad/Municipio.
   */
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  city: string;

  /**
   * Estado.
   */
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  state: string;

  /**
   * RFC del cliente (12 o 13 caracteres).
   */
  @IsString()
  @IsNotEmpty()
  @Matches(/^[A-Z&Ñ]{3,4}\d{6}[A-Z0-9]{3}$/i)
  rfc: string;

  /**
   * Nombre comercial.
   */
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  businessName: string;
}

export class Base64DocumentDto {
  /**
   * Archivo en base64 (se acepta también Data URI).
   */
  @IsString()
  @IsNotEmpty()
  base64: string;

  /**
   * MIME type del archivo (e.g. image/jpeg, image/png).
   */
  @IsString()
  @IsNotEmpty()
  mimeType: string;

  /**
   * Nombre de archivo (opcional) para auditoría.
   */
  @IsString()
  @IsOptional()
  fileName?: string;
}

export class OnboardingCompleteDriverDto {
  /**
   * Calle del repartidor.
   */
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  street: string;

  /**
   * Número exterior (opcional).
   */
  @IsString()
  @IsOptional()
  streetNumber?: string;

  /**
   * Código postal (5 dígitos).
   */
  @IsString()
  @IsNotEmpty()
  @Matches(/^\d{5}$/)
  postalCode: string;

  /**
   * Colonia.
   */
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  colony: string;

  /**
   * Ciudad/Municipio.
   */
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  city: string;

/**
    * Estado.
   */
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  state: string;

  /**
   * Tipo de vehículo (bicicleta, motocicleta, coche, etc.).
   */
  @IsString()
  @IsNotEmpty()
  vehicleType: string;

  /**
   * Foto INE (base64).
   */
  @ValidateNested()
  @Type(() => Base64DocumentDto)
  ine: Base64DocumentDto;

  /**
   * Foto licencia de conducir (base64).
   */
  @ValidateNested()
  @Type(() => Base64DocumentDto)
  driverLicense: Base64DocumentDto;

  /**
   * Foto del vehículo (base64).
   */
  @ValidateNested()
  @Type(() => Base64DocumentDto)
  vehiclePhoto: Base64DocumentDto;
}
