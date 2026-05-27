# 04 - Servidor

## 4.1 Estructura del Servidor

### Stack Tecnológico

- **Framework:** NestJS 11
- **Lenguaje:** TypeScript 5
- **ORM:** Drizzle ORM 0.45
- **Base de datos:** PostgreSQL 8.20
- **Autenticación:** Better Auth 1.6 (cookie-based sessions)
- **WebSocket:** Socket.IO 4 (@nestjs/websockets)
- **Validación:** Zod 4 + class-validator + class-transformer
- **Hashing:** Argon2 0.44

---

## 4.2 Bootstrap

### `main.ts`

**Responsabilidades:**
- Crear aplicación NestJS
- Configurar CORS (orígenes permitidos desde variable `CORS_ORIGIN`)
- Configurar prefijo global `/api`
- Configurar body parser (JSON, 12mb limit)
- Configurar ValidationPipe global (whitelist, forbidNonWhitelisted, transform)
- Registrar GlobalExceptionFilter
- Iniciar servidor en puerto 3000 (o variable `PORT`)

### `app.module.ts`

**Módulos importados:**

```typescript
@Module({
  imports: [
    // Configuración global
    NestConfigModule.forRoot({ isGlobal: true, ... }),
    ThrottlerModule.forRoot([...]),  // Rate limiting

    // Módulos de dominio
    AuthModule,
    UsersModule,
    ProfilesModule,
    OrdersModule,
    AssignmentsModule,
    TrackingModule,
    IncidentsModule,
    NotificationsModule,
    WalletModule,
    SettlementsModule,
    OnboardingModule,
    EmailModule,
    ConfigModule,
    ChatModule,
  ],
  controllers: [HealthController],
  providers: [{ provide: 'APP_GUARD', useClass: ThrottlerGuard }],
})
```

**Middleware global:** `AuthMiddleware` aplicado a todas las rutas paraadjuntar `req.session`.

---

## 4.3 Módulos del Servidor

### Auth Module

**Archivos:**
- `server/src/auth/auth.module.ts`
- `server/src/auth/auth.controller.ts`
- `server/src/auth/auth.service.ts`
- `server/src/auth/better-auth.instance.ts`
- `server/src/auth/dto/auth.dto.ts`

**Características:**
- Usa Better Auth para autenticación email/password
- Controller actúa como adaptador Express → Web Request/Response
- Expone endpoint `/auth/get-session-with-role` que combina sesión con rol de DB
- Soporta: sign-in, sign-up, sign-out, get-session

---

### Users Module

**Archivos:**
- `server/src/users/users.module.ts`
- `server/src/users/users.controller.ts`
- `server/src/users/users.service.ts`
- `server/src/users/user-profile.service.ts`
- `server/src/users/user-query.service.ts`
- `server/src/users/user-creation.service.ts`
- `server/src/users/user-notification.service.ts`
- `server/src/users/user-status.service.ts`

**Características:**
- CRUD de usuarios
- Creación de clientes/repartidores por admin
- Cambio de estado de usuarios (activo, deshabilitado, pendiente_verificacion)
- Listado con paginación y filtros por rol/estado

---

### Orders Module

**Archivos:**
- `server/src/orders/orders.module.ts`
- `server/src/orders/orders.controller.ts` (cliente)
- `server/src/orders/orders.service.ts`
- `server/src/orders/orders.dto.ts`
- `server/src/orders/orders.admin.controller.ts`
- `server/src/orders/orders.driver.controller.ts`
- `server/src/orders/order-creation.service.ts`
- `server/src/orders/order-delivery.service.ts`
- `server/src/orders/order-query.service.ts`
- `server/src/orders/order-workflow.service.ts`
- `server/src/orders/order-offer.service.ts`
- `server/src/orders/driver-matcher.service.ts`

**Características:**
- Creación de pedidos
- Publicación de pedidos (cliente)
- Asignación manual o automática a repartidores
- Workflow de estados (creado → disponible → asignado → aceptado → ...)
- Estadísticas para clientes, repartidores y admins
- Cálculo de comisiones del repartidor

---

### Tracking Module

**Archivos:**
- `server/src/tracking/tracking.module.ts`
- `server/src/tracking/tracking.controller.ts`
- `server/src/tracking/tracking.service.ts`
- `server/src/tracking/tracking.gateway.ts`
- `server/src/tracking/tracking.dto.ts`

**Características:**
- Persistencia de ubicación del repartidor
- Gateway WebSocket para eventos en tiempo real
- Eventos: `location_update`, `state_change`, `order:offer`

---

### Wallet Module

**Archivos:**
- `server/src/wallet/wallet.module.ts`
- `server/src/wallet/wallet.controller.ts`
- `server/src/wallet/wallet.admin.controller.ts`
- `server/src/wallet/wallet.service.ts`
- `server/src/wallet/wallet-account.service.ts`
- `server/src/wallet/wallet-charges.service.ts`
- `server/src/wallet/wallet-topup.service.ts`
- `server/src/wallet/wallet-transaction.service.ts`
- `server/src/wallet/wallet.dto.ts`

**Características:**
- Consulta de saldo
- Historial de transacciones
- Recargas de créditos (mock MVP)
- Cargos por servicio y comisiones

---

### Chat Module

**Archivos:**
- `server/src/chat/chat.module.ts`
- `server/src/chat/chat.controller.ts`
- `server/src/chat/chat.service.ts`

**Características:**
- Canales de chat por orden
- Mensajes con soporte para imágenes (base64)
- Eventos WebSocket para mensajes en tiempo real

---

### Incidents Module

**Archivos:**
- `server/src/incidents/incidents.module.ts`
- `server/src/incidents/incidents.controller.ts`
- `server/src/incidents/incidents.service.ts`
- `server/src/incidents/incidents.dto.ts`

**Características:**
- Catálogo de tipos de incidencias
- Creación de incidencias (cliente/repartidor)
- Resolución de incidencias (admin/cliente)
- Estados: abierta, en_proceso, resuelta

---

### Settlements Module

**Archivos:**
- `server/src/settlements/settlements.module.ts`
- `server/src/settlements/settlements.controller.ts`
- `server/src/settlements/settlements.service.ts`
- `server/src/settlements/settlements.dto.ts`

**Características:**
- Registro de pagos de productos COD
- Seguimiento de cobros
- Ajustes manuales
- Estados: pendiente, conciliado

---

### Onboarding Module

**Archivos:**
- `server/src/onboarding/onboarding.module.ts`
- `server/src/onboarding/onboarding.controller.ts`
- `server/src/onboarding/onboarding.service.ts`
- `server/src/onboarding/onboarding-setup.service.ts`
- `server/src/onboarding/onboarding-profile.service.ts`
- `server/src/onboarding/onboarding-user-status.service.ts`
- `server/src/onboarding/geoapify.service.ts`
- `server/src/onboarding/onboarding.dto.ts`

**Características:**
- Setup inicial post-registro (rol, teléfono, nombre)
- Completar perfil cliente (RFC, dirección fiscal)
- Completar perfil repartidor (INE, licencia, foto del vehículo)
- Búsqueda de código postal

---

### Profiles Module

**Archivos:**
- `server/src/profiles/profiles.module.ts`
- `server/src/profiles/profiles.controller.ts`
- `server/src/profiles/profiles.service.ts`
- `server/src/profiles/profiles.dto.ts`

**Características:**
- CRUD de perfiles de cliente y repartidor
- Actualización de disponibilidad del repartidor

---

### Config Module

**Archivos:**
- `server/src/config/config.module.ts`
- `server/src/config/config.controller.ts`
- `server/src/config/config.service.ts`
- `server/src/config/env.schema.ts`

**Características:**
- Consulta y actualización de `service_fees` (costos de envío por prioridad)

---

### Notifications Module

**Archivos:**
- `server/src/notifications/notifications.module.ts`
- `server/src/notifications/notifications.controller.ts`
- `server/src/notifications/notifications.service.ts`
- `server/src/notifications/notifications.dto.ts`

**Características:**
- Gestión de tokens Expo Push
- Envío de notificaciones in-app

---

### Common (Componentes Compartidos)

| Archivo | Descripción |
|---------|-------------|
| `common/auth.middleware.ts` | Middleware que adjunta sesión Better Auth a `req.session` |
| `common/current-user.decorator.ts` | Decorador `@CurrentUser()` para obtener userId |
| `common/roles.decorator.ts` | Decorador `@Roles('admin', 'cliente', ...)` |
| `common/roles.guard.ts` | Guard que verifica roles |
| `common/session.guard.ts` | Guard que verifica sesión activa |
| `common/global-exception.filter.ts` | Filtro global de excepciones |
| `common/health.controller.ts` | Health check endpoint |
| `common/document-upload.service.ts` | Servicio de subida de documentos |

---

## 4.4 Base de Datos (Schema)

### Tablas Principales

| Tabla | Descripción |
|-------|-------------|
| `user` | Usuarios (clientes, repartidores, admins) |
| `session`, `account`, `verification` | Tablas de Better Auth |
| `customer_profiles` | Perfiles de clientes (dirección, RFC) |
| `driver_profiles` | Perfiles de repartidores (vehículo, documentos) |
| `user_documents` | Documentos de usuarios |
| `orders` | Pedidos/envíos |
| `order_addresses` | Direcciones normalizadas de órdenes |
| `order_status_history` | Historial de estados |
| `order_events` | Eventos/timeline de órdenes |
| `assignments` | Asignaciones de pedidos a repartidores |
| `driver_locations` | Historial de ubicaciones |
| `incidents` | Incidencias |
| `incident_images` | Imágenes de incidencias |
| `chat_channels` | Canales de chat |
| `chat_messages` | Mensajes |
| `wallet_accounts` | Cuentas de créditos |
| `wallet_transactions` | Transacciones de wallet |
| `credit_topups` | Recargas de créditos |
| `order_charges` | Cargos por orden (servicio, comisión) |
| `driver_earnings` | Ganancias de repartidores |
| `notifications` | Notificaciones in-app |
| `user_push_tokens` | Tokens Expo Push |
| `service_fees` | Configuración de costos |
| `product_payments` | Pagos de productos COD |
| `settlement_records` | Registros de conciliación |
| `settlement_adjustments` | Ajustes de conciliación |

---

## 4.5 Guards y Decoradores

### RolesGuard

Aplica `@Roles()` en controladores/métodos para restringir acceso por rol.

```typescript
@UseGuards(RolesGuard)
@Roles('admin', 'cliente')
```

### SessionGuard

Verifica que exista una sesión activa.

```typescript
@UseGuards(SessionGuard)
```

### ThrottlerGuard

Rate limiting configurado en `app.module.ts`:

```typescript
ThrottlerModule.forRoot([
  { name: 'auth', ttl: 60000, limit: 50 },      // 50 req/min para auth
  { name: 'default', ttl: 60000, limit: 500 }, // 500 req/min general
])
```

---

## 4.6 Variables de Entorno

| Variable | Descripción |
|----------|-------------|
| `PORT` | Puerto del servidor (default: 3000) |
| `HOST` | Host (default: 0.0.0.0) |
| `CORS_ORIGIN` | Orígenes permitidos para CORS (separados por coma) |
| `DATABASE_URL` | URL de conexión a PostgreSQL |
| `BETTER_AUTH_SECRET` | Secret para Better Auth |
| `GEOAPIFY_API_KEY` | API key de Geoapify |
| `CLOUDINARY_*` | Configuración de Cloudinary |
| `EXPO_ACCESS_TOKEN` | Token de Expo para push notifications |

---

## 4.7 Servicios de Negocio Principales

### OrderCreationService

- Crea órdenes con validación de datos
- Calcula costo de servicio según prioridad
- Genera publicId aleatorio
- Crea registro inicial en wallet

### OrderWorkflowService

- Transiciones de estado de pedidos
- Publicación de pedidos
- Asignación/reclamación de pedidos
- Cancelación
- Abandonar pedido (repartidor)

### OrderDeliveryService

- Confirmación de entrega con evidencia
- Subida de imagen a Cloudinary
- Registro de datos del receptor
- Actualización de estado a `entregado`

### DriverMatcherService

- Busca repartidores disponibles
- Filtra por distancia máxima (3km del origen)
- Ordena por disponibilidad y distancia

### OrderOfferService

- Gestiona ofertas de pedidos a repartidores
- Expira ofertas automáticamente
- Notifica por WebSocket

### TrackingGateway

- Gestiona suscripciones a rooms de órdenes
- Emite eventos de ubicación y cambio de estado
- Chat en tiempo real