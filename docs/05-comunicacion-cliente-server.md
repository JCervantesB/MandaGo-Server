# 05 - Comunicación Cliente-Servidor

## 5.1 Base URLs

### Cliente

**Configuración en:** `client/src/config/api.ts`

```typescript
// Producción: configurable via EXPO_PUBLIC_API_URL
// Desarrollo:
if (__DEV__) {
  // Emulador Android: http://10.0.2.2:3000/api
  // Dispositivo físico: http://<dev-host-ip>:3000/api
}
```

### Servidor

- Puerto por defecto: `3000`
- Prefijo global: `/api`
- Health check: `GET /api/health`

---

## 5.2 Autenticación de Requests

### Mecanismo

- **Tipo:** Cookie-based sessions (Better Auth)
- **Header:** `credentials: 'include'` en todas las requests fetch
- **Session cookie:** Gestionada automáticamente por Better Auth

### Flujo de Auth

```
1. Registro:
   POST /auth/sign-up/email
   → Crea usuario en DB, inicia sesión

2. Login:
   POST /auth/sign-in/email
   → Valida credenciales, establece cookie de sesión

3. Obtener sesión:
   GET /auth/get-session-with-role
   → Retorna { user: { id, email, name, role } }

4. Logout:
   POST /auth/sign-out
   → Elimina sesión, limpia cookie
```

### Middleware de Sesión (Server)

`server/src/common/auth.middleware.ts` adjunta `req.session` a todas las requests.

---

## 5.3 Tabla de Consumo Cliente → Servidor

### Autenticación

| Acción en Cliente | Servicio/Hook | Endpoint | Método | Controlador |
|-------------------|----------------|----------|--------|-------------|
| Login | `auth-api.ts` | `/auth/sign-in/email` | POST | `AuthController` |
| Registro | `auth-api.ts` | `/auth/sign-up/email` | POST | `AuthController` |
| Logout | `auth-api.ts` | `/auth/sign-out` | POST | `AuthController` |
| Obtener sesión | `session-provider.tsx` | `/auth/get-session-with-role` | GET | `AuthController` |

### Onboarding

| Acción en Cliente | Servicio/Hook | Endpoint | Método | Controlador |
|-------------------|----------------|----------|--------|-------------|
| Setup inicial | `onboarding-api.ts` | `/onboarding/setup` | POST | `OnboardingController` |
| Estado onboarding | `onboarding-api.ts` | `/onboarding/status` | GET | `OnboardingController` |
| Completar cliente | `onboarding-api.ts` | `/onboarding/complete/client` | POST | `OnboardingController` |
| Completar repartidor | `onboarding-api.ts` | `/onboarding/complete/driver` | POST | `OnboardingController` |
| Buscar CP | `onboarding-api.ts` | `/onboarding/postal-lookup` | GET | `OnboardingController` |

### Órdenes (Cliente)

| Acción en Cliente | Servicio/Hook | Endpoint | Método | Controlador |
|-------------------|----------------|----------|--------|-------------|
| Crear orden | `create-shipment-screen.tsx` | `/orders` | POST | `OrdersController` |
| Listar mis órdenes | `use-shipments.ts`, `use-customer-shipments.ts` | `/orders` | GET | `OrdersController` |
| Ver detalle | `shipment-detail-screen.tsx` | `/orders/:id` | GET | `OrdersController` |
| Publicar orden | (no visible en cliente) | `/orders/:id/publish` | POST | `OrdersController` |
| Cancelar orden | (no visible en cliente) | `/orders/:id` | DELETE | `OrdersController` |
| Stats cliente | `use-shipments.ts` | `/orders/customer/stats` | GET | `OrdersController` |

### Órdenes (Repartidor)

| Acción en Cliente | Servicio/Hook | Endpoint | Método | Controlador |
|-------------------|----------------|----------|--------|-------------|
| Órdenes disponibles | `use-delivery-orders.ts` | `/driver/orders/available` | GET | `OrdersDriverController` |
| Órdenes asignadas | `use-delivery-orders.ts` | `/driver/orders/assigned` | GET | `OrdersDriverController` |
| Órdenes activas | `use-delivery-orders.ts` | `/driver/orders/active` | GET | `OrdersDriverController` |
| Órdenes entregadas | `use-delivery-orders.ts` | `/driver/orders/delivered` | GET | `OrdersDriverController` |
| Reclamar orden | `use-delivery-orders.ts` | `/driver/orders/:id/claim` | POST | `OrdersDriverController` |
| Actualizar estado | `use-delivery-orders.ts` | `/driver/orders/:id/status` | PATCH | `OrdersDriverController` |
| Confirmar entrega | `delivery-order-flow-screen.tsx` | `/driver/orders/:id/delivery/confirm` | POST | `OrdersDriverController` |
| Abandonar orden | (no visible) | `/driver/orders/:id/abandon` | POST | `OrdersDriverController` |
| Stats repartidor | `delivery-home-screen.tsx` | `/driver/orders/stats` | GET | `OrdersDriverController` |

### Órdenes (Admin)

| Acción en Cliente | Servicio/Hook | Endpoint | Método | Controlador |
|-------------------|----------------|----------|--------|-------------|
| Listar todas | `use-admin-orders.ts` | `/admin/orders` | GET | `OrdersAdminController` |
| Stats admin | `use-admin-orders.ts` | `/admin/orders/stats` | GET | `OrdersAdminController` |
| Ver detalle | `admin-order-detail-screen.tsx` | `/admin/orders/:id` | GET | `OrdersAdminController` |
| Ver repartidores eligible | `admin-order-detail-screen.tsx` | `/admin/orders/:id/eligible-drivers` | GET | `OrdersAdminController` |
| Ofrecer a repartidor | `admin-order-detail-screen.tsx` | `/admin/orders/:id/offer-driver` | POST | `OrdersAdminController` |
| Desasignar | `admin-order-detail-screen.tsx` | `/admin/orders/:id/unassign` | POST | `OrdersAdminController` |

### Tracking

| Acción en Cliente | Servicio/Hook | Endpoint | Método | Controlador/Gateway |
|-------------------|----------------|----------|--------|---------------------|
| Enviar ubicación | `app-state.tsx` (GlobalDriverLocationReporter) | `/tracking/location` | POST | `TrackingController` |
| Suscribirse a orden | `use-tracking-socket.ts` | Socket: `order:subscribe` | - | `TrackingGateway` |
| Desuscribirse | `use-tracking-socket.ts` | Socket: `order:unsubscribe` | - | `TrackingGateway` |

### Chat

| Acción en Cliente | Servicio/Hook | Endpoint | Método | Controlador |
|-------------------|----------------|----------|--------|-------------|
| Obtener canales | `use-chat.ts` | `/chat/channels` | GET | `ChatController` |
| Mensajes de canal | `use-chat.ts` | `/chat/channels/:id/messages` | GET | `ChatController` |
| Enviar mensaje | `use-chat.ts` | `/chat/channels/:id/messages` | POST | `ChatController` |
| Obtener/crear canal | `use-chat.ts` | `/chat/orders/:orderId/channel` | POST | `ChatController` |
| Unirse a canal (socket) | `socket-client.ts` | Socket: `chat:join` | - | `TrackingGateway` |

### Wallet

| Acción en Cliente | Servicio/Hook | Endpoint | Método | Controlador |
|-------------------|----------------|----------|--------|-------------|
| Ver saldo | `use-wallet.ts` | `/wallet/balance` | GET | `WalletController` |
| Historial | `use-wallet.ts` | `/wallet/transactions` | GET | `WalletController` |
| Recargar | `use-wallet.ts` | `/wallet/topup` | POST | `WalletController` |

### Incidencias

| Acción en Cliente | Servicio/Hook | Endpoint | Método | Controlador |
|-------------------|----------------|----------|--------|-------------|
| Catálogo | `use-incidents.ts` | `/incidents/catalog` | GET | `IncidentsController` |
| Crear | `use-incidents.ts` | `/incidents` | POST | `IncidentsController` |
| Listar (cliente) | `use-incidents.ts` | `/incidents/client/list` | GET | `IncidentsController` |
| Listar (repartidor) | `use-incidents.ts` | `/incidents/driver/list` | GET | `IncidentsController` |
| Listar (admin) | `incidents-admin-screen.tsx` | `/incidents` | GET | `IncidentsController` |
| Detalle | `incident-detail-screen.tsx` | `/incidents/:id` | GET | `IncidentsController` |
| Resolver | `incident-detail-screen.tsx` | `/incidents/:id/resolve` | PATCH | `IncidentsController` |
| Incidencia abierta por orden | `use-incidents.ts` | `/incidents/order/:orderId/open` | GET | `IncidentsController` |

### Usuarios/Admin

| Acción en Cliente | Servicio/Hook | Endpoint | Método | Controlador |
|-------------------|----------------|----------|--------|-------------|
| Detalles cliente | `admin-api.ts` | `/users/:id/details` | GET | `UsersController` |
| Actualizar estado | `admin-api.ts` | `/users/:id/status` | PATCH | `UsersController` |
| Rechazar | `admin-api.ts` | `/users/:id/reject` | PATCH | `UsersController` |
| Clientes pending | `use-clients-list.ts` | `/users/pending-onboarding/paginated` | GET | `UsersController` |
| Clientes activos | `use-clients-list.ts` | `/users/active/paginated` | GET | `UsersController` |
| Clientes disabled | `use-clients-list.ts` | `/users/disabled/paginated` | GET | `UsersController` |
| Repartidores pending | `use-drivers-list.ts` | `/users/pending-onboarding/paginated?role=repartidor` | GET | `UsersController` |
| Repartidores activos | `use-drivers-list.ts` | `/users/active/paginated?role=repartidor` | GET | `UsersController` |
| Repartidores disabled | `use-drivers-list.ts` | `/users/disabled/paginated?role=repartidor` | GET | `UsersController` |

### Configuración

| Acción en Cliente | Servicio/Hook | Endpoint | Método | Controlador |
|-------------------|----------------|----------|--------|-------------|
| Obtener fees | `use-service-fees.ts` | `/config/service-fees` | GET | `ConfigController` |
| Actualizar fees | `config-finance-admin-screen.tsx` | `/config/service-fees` | PATCH | `ConfigController` |

### Conciliación

| Acción en Cliente | Servicio/Hook | Endpoint | Método | Controlador |
|-------------------|----------------|----------|--------|-------------|
| Listarconciliaciones | (no visible en cliente) | `/settlements` | GET | `SettlementsController` |
| Conciliar | (no visible en cliente) | `/settlements/:orderId/settle` | POST | `SettlementsController` |
| Agregar ajuste | (no visible en cliente) | `/settlements/:orderId/adjustments` | POST | `SettlementsController` |

---

## 5.4 Manejo de Errores

### Cliente

El cliente maneja errores de API de forma consistente:

```typescript
try {
  const response = await fetch(url, { credentials: 'include' });
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || 'Error desconocido');
  }
  // success
} catch (err) {
  // handle error
}
```

### Servidor

`GlobalExceptionFilter` en `server/src/common/global-exception.filter.ts` estandariza errores:

```json
{
  "statusCode": 400,
  "message": "Mensaje de error",
  "error": "Bad Request"
}
```

---

## 5.5 Eventos WebSocket

### Gateway

`TrackingGateway` en `server/src/tracking/tracking.gateway.ts`

### Eventos del Cliente al Servidor

| Evento | Payload | Descripción |
|--------|---------|-------------|
| `order:subscribe` | `{ orderId: number }` | Suscribirse a actualizaciones de orden |
| `order:unsubscribe` | `{ orderId: number }` | Cancelar suscripción |
| `driver:subscribe` | `{ driverId: string }` | Suscribirse a actualizaciones de repartidor |
| `drivers:join` | - | Unirse a sala de repartidores |
| `chat:join` | `{ channelId: number }` | Unirse a canal de chat |
| `chat:leave` | `{ channelId: number }` | Salir de canal de chat |

### Eventos del Servidor al Cliente

| Evento | Payload | Descripción |
|--------|---------|-------------|
| `location_update` | `{ driverId, orderId, lat, lng, accuracy, timestamp }` | Nueva ubicación |
| `state_change` | `{ orderId, from, to, userId, timestamp }` | Cambio de estado |
| `order:offer` | `{ orderId, distanceKm, expiresAt }` | Nueva oferta de orden |
| `order:available` | `{ orderId }` | Orden disponible broadcast |
| `order:offer_expired` | `{ orderId }` | Oferta expirada |
| `driver:location` | `{ driverId, lat, lng }` | Ubicación de repartidor |
| `chat:message` | Payload de mensaje | Nuevo mensaje de chat |

---

## 5.6 Payload de CreateOrderDto

```typescript
// Cliente → Servidor (POST /orders)
{
  originAddress: string;       // "Calle 123, Colonia, Ciudad"
  originLat: number;           // 19.4326
  originLng: number;           // -99.1332
  destAddress: string;        // "Av. Principal #456"
  destLat: number;
  destLng: number;
  destName: string;           // "Juan Pérez"
  destPhone: string;          // "5551234567"
  packageDescription: string; // "Paquete con documentos"
  packageSize: 'chico' | 'mediano' | 'grande';
  packageWeight?: string;     // "2kg"
  packageDimensions?: string;  // "30x20x10cm"
  priority?: 'normal' | 'express' | 'urgente';
  productType?: 'sin_costo' | 'contra_entrega';
  productAmount?: number;     // Monto del producto (COD)
  productPaymentMode?: 'sin_cobro' | 'prepago' | 'digital_previo' | 'cod';
  productAmountMxn?: number;  // Monto en MXN
}
```

---

## 5.7 Inconsistencias Detectadas

| # | Descripción | Gravedad | Archivos |
|---|-------------|----------|----------|
| 1 | No existe un archivo `shipment-api.ts` centralizado; las llamadas a `/orders` se hacen directamente con `fetch` en los screens | Baja | `create-shipment-screen.tsx` |
| 2 | El hook `use-delivery-orders.ts` usa `useCallback` pero depende de `onSuccess` que podría ser una función nueva en cada render | Baja | `use-delivery-orders.ts:79` |
| 3 | `OrderStatus` está definido tanto en `server/src/orders/orders.dto.ts` como exportado desde `client/src/types/delivery-order.ts` - posible desalineación | Media | Schema vs cliente |
| 4 | El endpoint `POST /auth/sign-up/email` de Better Auth podría no validar si el email ya existe (better-auth hace esto internamente, pero el error podría no estar manejado en cliente) | Baja | `register-screen.tsx` |