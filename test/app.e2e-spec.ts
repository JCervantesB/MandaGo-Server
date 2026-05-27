import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';

/**
 * Archivo: app.e2e-spec
 *
 * Propósito:
 * - Proveer una prueba E2E mínima que confirme que el servidor responde HTTP.
 *
 * Contexto educativo:
 * - Una prueba E2E arranca una instancia real de NestJS (in-memory) y hace requests HTTP
 *   con supertest, validando el comportamiento desde la perspectiva del cliente.
 */
describe('App (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  /**
   * Caso base:
   * - Verifica el endpoint de healthcheck, que es el contrato mínimo para saber
   *   que el servidor está activo.
   */
  it('/api/health (GET)', () => {
    const httpServer = app.getHttpServer() as unknown as Parameters<
      typeof request
    >[0];
    return request(httpServer).get('/api/health').expect(200);
  });

  afterEach(async () => {
    await app.close();
  });
});
