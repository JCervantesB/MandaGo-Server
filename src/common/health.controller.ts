import { Controller, Get } from '@nestjs/common';

/**
 * Endpoint de healthcheck para verificar que la API está operativa.
 */
@Controller('health')
export class HealthController {
  @Get()
  check() {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    };
  }
}
