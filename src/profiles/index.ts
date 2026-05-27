/**
 * Barrel file del módulo de perfiles.
 *
 * Objetivo:
 * - Simplificar imports desde otros módulos (p. ej. `import { ProfilesModule } from './profiles'`).
 * - Centralizar exportaciones públicas del feature para reducir acoplamiento a rutas internas.
 */
export { ProfilesModule } from './profiles.module';
export { ProfilesService } from './profiles.service';
export { ProfilesController } from './profiles.controller';
