/**
 * Archivo: incidents/index
 *
 * Propósito:
 * - Centralizar exportaciones públicas del dominio `incidents`.
 *
 * Nota didáctica:
 * - Este patrón evita imports profundos desde otros módulos y reduce acoplamiento.
 */
export { IncidentsModule } from './incidents.module';
export { IncidentsService } from './incidents.service';
export { IncidentsController } from './incidents.controller';
export { CreateIncidentDto, ResolveIncidentDto, IncidentImageDto, incidentCatalog } from './incidents.dto';
export type { IncidentCode } from './incidents.dto';
