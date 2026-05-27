import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';

/**
 * Archivo: auth.e2e-spec
 *
 * Propósito:
 * - Validar, de punta a punta, los flujos críticos de autenticación y autorización.
 *
 * Qué valida (alto nivel):
 * - Login con credenciales válidas e inválidas.
 * - Lectura de sesión actual (cookie válida vs ausencia de cookie).
 * - Acceso a rutas protegidas por rol (admin) y denegación sin sesión.
 *
 * Contexto educativo:
 * - Esta prueba usa la app NestJS real (con middlewares, guards y pipes).
 * - A diferencia de un test unitario, aquí validamos el “contrato HTTP” completo.
 */

/**
 * Pruebas E2E de Autenticación y Roles para MandaGo.
 *
 * Cubre los escenarios de SPEC-001 y SPEC-003:
 * - Login (éxito/error)
 * - Sesión (verificación de JWT y datos)
 * - Logout
 * - Roles (acceso a rutas de admin)
 */
describe('Authentication (e2e)', () => {
  let app: INestApplication;
  let adminCookie: string;
  let httpServer: Parameters<typeof request>[0];

  // Credenciales del admin creado en el seed
  const adminCredentials = {
    email: 'admin@mandago.com',
    password: 'admin123',
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe());
    app.setGlobalPrefix('api'); // Asegurarnos de usar el prefijo si existe
    await app.init();
    const server = app.getHttpServer() as unknown;
    httpServer = server as Parameters<typeof request>[0];
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /auth/sign-in/email (Login)', () => {
    it('debe iniciar sesión exitosamente con credenciales de administrador', async () => {
      const response = await request(httpServer)
        .post('/api/auth/sign-in/email')
        .send(adminCredentials)
        .expect(200);

      const body = response.body as { user: { email: string; role: string } };
      expect(body).toHaveProperty('user');
      expect(body.user.email).toBe(adminCredentials.email);
      expect(body.user.role).toBe('admin');

      // Capturar la cookie de sesión para pruebas posteriores
      const cookies = response.headers['set-cookie'] as unknown as
        | string[]
        | undefined;
      adminCookie = (cookies ?? []).map((c) => c.split(';')[0]).join('; ');
      expect(adminCookie).toBeDefined();
    });

    it('debe fallar con contraseña incorrecta', async () => {
      const response = await request(httpServer)
        .post('/api/auth/sign-in/email')
        .send({
          email: adminCredentials.email,
          password: 'wrongpassword',
        })
        .expect(401);

      const body = response.body as { message?: string };
      expect(body).toHaveProperty('message');
    });

    it('debe fallar con usuario inexistente', async () => {
      await request(httpServer)
        .post('/api/auth/sign-in/email')
        .send({
          email: 'nonexistent@mandago.com',
          password: 'password123',
        })
        .expect(401);
    });
  });

  describe('GET /auth/get-session (Sesión)', () => {
    it('debe obtener la sesión actual con una cookie válida', async () => {
      const response = await request(httpServer)
        .get('/api/auth/get-session')
        .set('Cookie', adminCookie)
        .expect(200);

      const body = response.body as {
        user: { email: string; role: string };
        session: unknown;
      };
      expect(body).toHaveProperty('user');
      expect(body.user.email).toBe(adminCredentials.email);
      expect(body.user.role).toBe('admin');
      expect(body).toHaveProperty('session');
    });

    it('debe retornar 401 sin cookie de sesión', async () => {
      await request(httpServer).get('/api/auth/get-session').expect(401);
    });
  });

  describe('Protección de Rutas y Roles (SPEC-003)', () => {
    it('debe permitir el acceso a /users (Admin) con sesión de administrador', async () => {
      const response = await request(httpServer)
        .get('/api/users')
        .set('Cookie', adminCookie)
        .expect(200);

      const body = response.body as unknown;
      expect(Array.isArray(body)).toBe(true);
    });

    it('debe denegar el acceso a /users sin autenticación', async () => {
      await request(httpServer).get('/api/users').expect(401);
    });

    // Nota: Para probar el acceso denegado a un usuario regular,
    // primero tendríamos que crear uno en el test.
  });

  describe('POST /auth/sign-out (Logout)', () => {
    it('debe cerrar sesión exitosamente', async () => {
      await request(httpServer)
        .post('/api/auth/sign-out')
        .set('Cookie', adminCookie)
        .expect(200);

      // Verificar que la sesión ya no es válida
      await request(httpServer)
        .get('/api/auth/get-session')
        .set('Cookie', adminCookie)
        .expect(401);
    });
  });
});
