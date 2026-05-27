import { IsIn, IsOptional, IsString, IsNotEmpty } from 'class-validator';

/**
 * Conjunto de valores permitidos para la disponibilidad de un conductor.
 *
 * Debe mantenerse alineado con el enum en base de datos (Drizzle) para evitar
 * discrepancias entre validación de API y reglas de persistencia.
 */
export type DriverAvailability = 'disponible' | 'ocupado' | 'offline';

/**
 * Payload para crear el perfil de un cliente (asociado 1:1 a un usuario).
 */
export class CreateCustomerProfileDto {
  /**
   * ID del usuario al que pertenece el perfil.
   *
   * Regla del dominio: un usuario puede tener a lo sumo un perfil de cliente.
   */
  @IsString()
  @IsNotEmpty()
  userId: string;

  /**
   * Calle del cliente.
   */
  @IsString()
  @IsOptional()
  street?: string;

  /**
   * Número exterior.
   */
  @IsString()
  @IsOptional()
  streetNumber?: string;

  /**
   * Código postal.
   */
  @IsString()
  @IsOptional()
  postalCode?: string;

  /**
   * Colonia.
   */
  @IsString()
  @IsOptional()
  colony?: string;

  /**
   * Ciudad.
   */
  @IsString()
  @IsOptional()
  city?: string;

  /**
   * Estado.
   */
  @IsString()
  @IsOptional()
  state?: string;

  /**
   * RFC del cliente (si aplica).
   */
  @IsString()
  @IsOptional()
  rfc?: string;

  /**
   * Razón social / nombre comercial del negocio (si aplica).
   */
  @IsString()
  @IsOptional()
  businessName?: string;
}

/**
 * Payload para actualizar el perfil de un cliente.
 *
 * Todos los campos son opcionales para permitir actualizaciones parciales
 * (semántica PATCH).
 */
export class UpdateCustomerProfileDto {
  /**
   * Calle del cliente.
   */
  @IsString()
  @IsOptional()
  street?: string;

  /**
   * Número exterior.
   */
  @IsString()
  @IsOptional()
  streetNumber?: string;

  /**
   * Código postal.
   */
  @IsString()
  @IsOptional()
  postalCode?: string;

  /**
   * Colonia.
   */
  @IsString()
  @IsOptional()
  colony?: string;

  /**
   * Ciudad.
   */
  @IsString()
  @IsOptional()
  city?: string;

  /**
   * Estado.
   */
  @IsString()
  @IsOptional()
  state?: string;

  /**
   * RFC del cliente (si aplica).
   */
  @IsString()
  @IsOptional()
  rfc?: string;

  /**
   * Razón social / nombre comercial del negocio (si aplica).
   */
  @IsString()
  @IsOptional()
  businessName?: string;
}

/**
 * Payload para crear el perfil de un repartidor (asociado 1:1 a un usuario).
 */
export class CreateDriverProfileDto {
  /**
   * ID del usuario al que pertenece el perfil.
   *
   * Regla del dominio: un usuario puede tener a lo sumo un perfil de repartidor.
   */
  @IsString()
  @IsNotEmpty()
  userId: string;

  /**
   * Calle del repartidor.
   */
  @IsString()
  @IsOptional()
  street?: string;

  /**
   * Número exterior.
   */
  @IsString()
  @IsOptional()
  streetNumber?: string;

  /**
   * Código postal.
   */
  @IsString()
  @IsOptional()
  postalCode?: string;

  /**
   * Colonia.
   */
  @IsString()
  @IsOptional()
  colony?: string;

  /**
   * Ciudad.
   */
  @IsString()
  @IsOptional()
  city?: string;

  /**
   * Estado.
   */
  @IsString()
  @IsOptional()
  state?: string;

  @IsIn(['disponible', 'ocupado', 'offline'])
  @IsOptional()
  availability?: DriverAvailability;

  /**
   * URL del documento INE.
   *
   * Se almacena como string porque el backend no asume el proveedor de archivos
   * (Cloudinary/UploadThing/etc.); solo persiste el enlace.
   */
  @IsString()
  @IsOptional()
  ineUrl?: string;

  /**
   * URL de la licencia de conducir.
   */
  @IsString()
  @IsOptional()
  driverLicenseUrl?: string;

  /**
   * URL de la foto del vehículo.
   */
  @IsString()
  @IsOptional()
  vehiclePhotoUrl?: string;

  /**
   * Tipo de vehículo.
   */
  @IsString()
  @IsOptional()
  vehicleType?: string;
}

/**
 * Payload para actualizar el perfil de un conductor.
 *
 * Todos los campos son opcionales para permitir actualizaciones parciales
 * (semántica PATCH).
 */
export class UpdateDriverProfileDto {
  /**
   * Calle del repartidor.
   */
  @IsString()
  @IsOptional()
  street?: string;

  /**
   * Número exterior.
   */
  @IsString()
  @IsOptional()
  streetNumber?: string;

  /**
   * Código postal.
   */
  @IsString()
  @IsOptional()
  postalCode?: string;

  /**
   * Colonia.
   */
  @IsString()
  @IsOptional()
  colony?: string;

  /**
   * Ciudad.
   */
  @IsString()
  @IsOptional()
  city?: string;

  /**
   * Estado.
   */
  @IsString()
  @IsOptional()
  state?: string;

  @IsIn(['disponible', 'ocupado', 'offline'])
  @IsOptional()
  availability?: DriverAvailability;

  /**
   * URL del documento INE.
   */
  @IsString()
  @IsOptional()
  ineUrl?: string;

/**
   * URL de la licencia de conducir.
   */
  @IsString()
  @IsOptional()
  driverLicenseUrl?: string;

  /**
   * URL de la foto del vehículo.
   */
  @IsString()
  @IsOptional()
  vehiclePhotoUrl?: string;

  /**
   * Tipo de vehículo.
   */
  @IsString()
  @IsOptional()
  vehicleType?: string;
}
