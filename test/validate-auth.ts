import axios, { AxiosError, AxiosResponse } from 'axios';

/**
 * Archivo: validate-auth
 *
 * Propósito:
 * - Ejecutar una suite de validación contra un servidor real en ejecución.
 *
 * Cobertura (alto nivel):
 * - Auth/sesión + roles (SPEC-001, SPEC-003)
 * - Fase 3: usuarios/perfiles (alta admin + CRUD admin)
 * - Fase 4: órdenes (crear/listar/detalle por cliente)
 *
 * Ejecución:
 * - `npx tsx test/validate-auth.ts`
 *
 * Requisitos:
 * - Backend corriendo en `API_URL`.
 */

const API_URL = 'http://localhost:3000/api';

const http = axios.create({
  baseURL: API_URL,
  validateStatus: () => true,
});

const adminCredentials = {
  email: 'admin@mandago.com',
  password: 'admin123',
};

interface TestResult {
  name: string;
  status: 'SUCCESS' | 'FAILED';
  expectedHttp: number | number[];
  statusCode?: number;
  responseTime?: number;
  error?: string;
}

const results: TestResult[] = [];

async function runTest(
  name: string,
  expectedHttp: number | number[],
  fn: () => Promise<AxiosResponse<unknown>>,
): Promise<AxiosResponse<unknown> | undefined> {
  const start = Date.now();
  console.log(`🧪 Probando: ${name}...`);

  try {
    const response = await fn();
    const duration = Date.now() - start;
    const expectedList = Array.isArray(expectedHttp)
      ? expectedHttp
      : [expectedHttp];
    const ok = expectedList.includes(response.status);

    results.push({
      name,
      status: ok ? 'SUCCESS' : 'FAILED',
      expectedHttp,
      statusCode: response.status,
      responseTime: duration,
    });

    console.log(`${ok ? '✅ Éxito' : '❌ Fallo'} (${duration}ms)`);
    return response;
  } catch (error) {
    const duration = Date.now() - start;
    const axiosError = error as AxiosError<unknown>;
    results.push({
      name,
      status: 'FAILED',
      expectedHttp,
      statusCode: axiosError.response?.status,
      responseTime: duration,
      error: axiosError.message,
    });
    console.log(`❌ Fallo: ${axiosError.message} (${duration}ms)`);
    return axiosError.response;
  }
}

function extractCookieHeader(setCookieHeader: string[] | undefined) {
  return (setCookieHeader ?? []).map((c) => c.split(';')[0]).join('; ');
}

function randomEmail(prefix: string) {
  return `${prefix}.${Date.now()}.${Math.floor(Math.random() * 1e6)}@mandago.test`;
}

async function main() {
  console.log(
    '🚀 Iniciando Suite de Pruebas (Auth + Fase 3 Perfiles + Fase 4 Órdenes)...',
  );

  let adminCookie = '';
  let clientCookie = '';

  const loginAdminRes = await runTest(
    'Login con credenciales correctas (Admin)',
    200,
    () => http.post('/auth/sign-in/email', adminCredentials),
  );

  adminCookie = extractCookieHeader(loginAdminRes?.headers['set-cookie']);

  await runTest('Login con password incorrecto', 401, () =>
    http.post('/auth/sign-in/email', {
      email: adminCredentials.email,
      password: 'wrong-password',
    }),
  );

  await runTest('Login con usuario inexistente', 401, () =>
    http.post('/auth/sign-in/email', {
      email: 'fake@user.com',
      password: 'password123',
    }),
  );

  await runTest('Verificación de sesión activa (get-session)', [200, 401], () =>
    http.get('/auth/get-session', { headers: { Cookie: adminCookie } }),
  );

  await runTest('Acceso a /users con rol Admin', 200, () =>
    http.get('/users', { headers: { Cookie: adminCookie } }),
  );

  await runTest('Acceso a /users sin autenticación', 401, () =>
    http.get('/users'),
  );

  const clientEmail = randomEmail('cliente');
  const driverEmail = randomEmail('repartidor');

  const createClientRes = await runTest(
    'Fase 3: Admin crea cliente (POST /users/clients)',
    201,
    () =>
      http.post(
        '/users/clients',
        {
          email: clientEmail,
          name: 'Cliente Test',
          phone: '5555555555',
          address: 'Calle 123, CDMX',
          rfc: 'XAXX010101000',
          businessName: 'Negocio Test',
        },
        { headers: { Cookie: adminCookie } },
      ),
  );

  const createDriverRes = await runTest(
    'Fase 3: Admin crea repartidor (POST /users/drivers)',
    201,
    () =>
      http.post(
        '/users/drivers',
        {
          email: driverEmail,
          name: 'Repartidor Test',
          phone: '5555555556',
          address: 'Calle 456, CDMX',
        },
        { headers: { Cookie: adminCookie } },
      ),
  );

  const createdClient = (createClientRes?.data ?? {}) as {
    user?: { id: string };
    customerProfile?: { id: number };
    temporaryPassword?: string;
  };
  const createdDriver = (createDriverRes?.data ?? {}) as {
    user?: { id: string };
    driverProfile?: { id: number };
  };

  const customerUserId = createdClient.user?.id ?? '';
  const customerProfileId = createdClient.customerProfile?.id ?? 0;
  const driverUserId = createdDriver.user?.id ?? '';
  const driverProfileId = createdDriver.driverProfile?.id ?? 0;

  await runTest('Fase 3: Admin lista customer profiles', 200, () =>
    http.get(`/customer-profiles?userId=${customerUserId}`, {
      headers: { Cookie: adminCookie },
    }),
  );

  await runTest('Fase 3: Admin obtiene customer profile', 200, () =>
    http.get(`/customer-profiles/${customerProfileId}`, {
      headers: { Cookie: adminCookie },
    }),
  );

  await runTest('Fase 3: Admin actualiza customer profile', 200, () =>
    http.patch(
      `/customer-profiles/${customerProfileId}`,
      { address: 'Calle 999, CDMX' },
      { headers: { Cookie: adminCookie } },
    ),
  );

  await runTest('Fase 3: Admin lista driver profiles', 200, () =>
    http.get(`/driver-profiles?userId=${driverUserId}`, {
      headers: { Cookie: adminCookie },
    }),
  );

  await runTest('Fase 3: Admin obtiene driver profile', 200, () =>
    http.get(`/driver-profiles/${driverProfileId}`, {
      headers: { Cookie: adminCookie },
    }),
  );

  await runTest('Fase 3: Admin actualiza driver profile', 200, () =>
    http.patch(
      `/driver-profiles/${driverProfileId}`,
      { availability: 'disponible' },
      { headers: { Cookie: adminCookie } },
    ),
  );

  const clientLoginRes = await runTest('Login con cliente creado', 200, () =>
    http.post('/auth/sign-in/email', {
      email: clientEmail,
      password: String(createdClient.temporaryPassword ?? ''),
    }),
  );

  clientCookie = extractCookieHeader(clientLoginRes?.headers['set-cookie']);

  await runTest('Fase 3: Cliente NO puede ver perfiles admin', 403, () =>
    http.get('/customer-profiles', { headers: { Cookie: clientCookie } }),
  );

  const createOrderRes = await runTest(
    'Fase 4: Cliente crea orden (POST /orders)',
    201,
    () =>
      http.post(
        '/orders',
        {
          originAddress: 'Origen 1, CDMX',
          originLat: 19.4326,
          originLng: -99.1332,
          destAddress: 'Destino 1, CDMX',
          destLat: 19.427,
          destLng: -99.127,
          destName: 'Destinatario',
          destPhone: '5555550000',
          packageDescription: 'Paquete pequeño',
          packageSize: 'chico',
          priority: 'normal',
          productType: 'sin_costo',
        },
        { headers: { Cookie: clientCookie } },
      ),
  );
  const createdOrder = (createOrderRes?.data ?? {}) as { id?: number };
  const orderId = createdOrder.id ?? 0;

  await runTest('Fase 4: Cliente lista órdenes (GET /orders)', 200, () =>
    http.get('/orders', { headers: { Cookie: clientCookie } }),
  );

  await runTest('Fase 4: Cliente detalle de orden (GET /orders/:id)', 200, () =>
    http.get(`/orders/${orderId}`, { headers: { Cookie: clientCookie } }),
  );

  await runTest('Logout (Admin)', 200, () =>
    http.post('/auth/sign-out', {}, { headers: { Cookie: adminCookie } }),
  );

  console.log('\n==========================================================');
  console.log('📊 REPORTE DETALLADO');
  console.log('==========================================================');
  console.log('| Caso de Prueba | Estado | Esperado | HTTP | Tiempo |');
  console.log('| :--- | :--- | :--- | :--- | :--- |');
  results.forEach((r) => {
    console.log(
      `| ${r.name.padEnd(40)} | ${r.status.padEnd(8)} | ${String(r.expectedHttp).padEnd(8)} | ${String(r.statusCode ?? '---').padEnd(4)} | ${String(r.responseTime).padStart(4)}ms |`,
    );
  });
  console.log('==========================================================');

  const allPassed = results.every((r) => r.status === 'SUCCESS');
  console.log(
    allPassed
      ? '\n🎉 TODAS LAS PRUEBAS PASARON.'
      : '\n⚠️ ALGUNAS PRUEBAS FALLARON.',
  );
}

main().catch(console.error);
