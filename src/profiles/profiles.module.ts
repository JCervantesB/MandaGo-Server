import { Module } from '@nestjs/common';
import { ProfilesController } from './profiles.controller';
import { ProfilesService } from './profiles.service';

/**
 * Módulo de perfiles (Phase 3).
 *
 * Este módulo agrupa la API de:
 * - Perfiles de operador.
 * - Perfiles de conductor.
 *
 * Responsabilidades:
 * - Registrar controlador (capa HTTP) y servicio (capa de acceso a datos).
 * - Exportar el servicio para que otros módulos puedan reutilizar la lógica de
 *   lectura/escritura de perfiles sin duplicación.
 */
@Module({
  controllers: [ProfilesController],
  providers: [ProfilesService],
  exports: [ProfilesService],
})
export class ProfilesModule {}
