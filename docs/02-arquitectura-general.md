# 02 - Arquitectura General

## 2.1 Vista General

```
┌─────────────────────────────────────────────────────────────────┐
│                        APP MÓVIL (CLIENT)                       │
│                                                                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐  │
│  │   Screens    │  │  Components   │  │       Hooks          │  │
│  │  (features)  │  │   (reusable)  │  │   (lógica estado)    │  │
│  └──────────────┘  └──────────────┘  └──────────────────────┘  │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │              Navegación (React Navigation)               │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │              Providers / Context / State                  │   │
│  │  SessionProvider │ AppStateProvider │ QueryProvider      │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │                    API Layer                               │   │
│  │  auth-api │ admin-api │ onboarding-api │ socket-client    │   │
│  └──────────────────────────────────────────────────────────┘   │
│                           │                                     │
└───────────────────────────│────────────────────────────────────┘
                            │ HTTP / WebSocket
                            │ credentials: include (cookies)
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│                      BACKEND (SERVER)                            │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │                   NestJS Application                      │   │
│  │                                                           │   │
│  │  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────┐  │   │
│  │  │  Auth   │ │  Users  │ │ Orders  │ │Wallet   │ │Chat │  │   │
│  │  │ Module  │ │ Module  │ │ Module  │ │ Module  │ │     │  │   │
│  │  └─────────┘ └─────────┘ └─────────┘ └─────────┘ └─────┘  │   │
│  │                                                           │   │
│  │  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────┐  │   │
│  │  │Tracking │ │Onboard- │ │Incidents│ │Settle-  │ │Conf │  │   │
│  │  │ Module  │ │ing Module│ │ Module  │ │ments    │ │ig   │  │   │
│  │  └─────────┘ └─────────┘ └─────────┘ └─────────┘ └─────┘  │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │              Better Auth Instance                          │   │
│  │  (Cookie-based sessions, email/password)                  │   │
│  └──────────────────────────────────────────────────────────┘   │
│                           │                                     │
│                           ▼                                     │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │              PostgreSQL + Drizzle ORM                      │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

---

## 2.2 Patrones Arquitectónicos

### Cliente (React Native)

| Patrón | Descripción | Implementación |
|--------|-------------|----------------|
| **Provider Pattern** | Estado global compartido | `SessionProvider`, `AppStateProvider`, `QueryProvider` |
| **Custom Hooks** | Lógica reutilizable de estado | `useCustomerShipments`, `useTrackingSocket`, etc. |
| **Repository Pattern** | Abstracción de acceso a datos | `*Api.ts` (auth-api, admin-api, etc.) |
| **Container/Presentational** | Separación UI/lógica | Screens (containers) + Components (presentational) |

### Servidor (NestJS)

| Patrón | Descripción | Implementación |
|--------|-------------|----------------|
| **Module Pattern** | Organización por dominio | Módulos `auth`, `users`, `orders`, etc. |
| **Controller-Service-Repository** | Separación de capas | Controllers delegan a Services, Services a DB |
| **Dependency Injection** | Inyección de dependencias | NestJS IoC container |
| **Decorator Pattern** | Metadata-based auth | `@Roles()`, `@CurrentUser()`, `@UseGuards()` |

---

## 2.3 Estructura de Carpetas

### Cliente (`client/`)

```
client/
├── App.tsx                    # Entry point, providers
├── app.json                   # Expo config
├── package.json
├── src/
│   ├── api/                   # API clients (admin-api.ts)
│   ├── auth/                  # Auth (auth-api.ts, session-provider.tsx, onboarding-api.ts, role-guard.ts)
│   ├── components/            # Componentes reutilizables
│   │   ├── admin-components/
│   │   ├── common/
│   │   ├── customer-components/
│   │   ├── delivery-components/
│   │   ├── onboarding/
│   │   ├── settings/
│   │   ├── shared/
│   │   ├── shipment/
│   │   └── ui/
│   ├── config/                # Configuración API (api.ts)
│   ├── constants/             # Constantes (vehicle-types.ts)
│   ├── data/                  # Datos estáticos (incident-catalog.ts)
│   ├── hooks/                 # Custom hooks (use-*.ts)
│   ├── navigation/            # Navegación (index.ts, root-navigator.tsx, types.ts)
│   ├── query/                 # React Query provider
│   ├── screens/               # Pantallas
│   │   ├── admin/
│   │   ├── customer/
│   │   ├── delivery/
│   │   ├── public/
│   │   └── shared/
│   ├── services/               # Servicios (socket-client.ts, geoapify-service.ts, shipment-transformers.ts)
│   ├── state/                 # Estado global (app-state.tsx)
│   ├── theme/                 # Temas y estilos
│   ├── types/                 # Tipos TypeScript
│   ├── utils/                 # Utilidades
│   └── validation/             # Esquemas Zod
└── assets/                    # Imágenes y recursos
```

### Servidor (`server/`)

```
server/
├── package.json
├── tsconfig.json
├── src/
│   ├── main.ts                # Bootstrap de la aplicación
│   ├── app.module.ts          # Módulo raíz
│   ├── auth/                  # Módulo de autenticación
│   │   ├── auth.controller.ts
│   │   ├── auth.service.ts
│   │   ├── auth.module.ts
│   │   ├── better-auth.instance.ts
│   │   └── dto/
│   ├── users/                 # Módulo de usuarios
│   │   ├── users.controller.ts
│   │   ├── users.service.ts
│   │   └── users.module.ts
│   ├── orders/                # Módulo de pedidos
│   │   ├── orders.controller.ts
│   │   ├── orders.service.ts
│   │   ├── orders.dto.ts
│   │   ├── orders.module.ts
│   │   ├── orders.admin.controller.ts
│   │   ├── orders.driver.controller.ts
│   │   ├── order-creation.service.ts
│   │   ├── order-delivery.service.ts
│   │   ├── order-query.service.ts
│   │   ├── order-workflow.service.ts
│   │   ├── order-offer.service.ts
│   │   └── driver-matcher.service.ts
│   ├── tracking/              # Módulo de tracking
│   │   ├── tracking.gateway.ts
│   │   ├── tracking.service.ts
│   │   ├── tracking.controller.ts
│   │   └── tracking.module.ts
│   ├── wallet/                # Módulo de wallet
│   │   ├── wallet.controller.ts
│   │   ├── wallet.admin.controller.ts
│   │   ├── wallet.service.ts
│   │   └── wallet.module.ts
│   ├── chat/                  # Módulo de chat
│   │   ├── chat.controller.ts
│   │   ├── chat.service.ts
│   │   └── chat.module.ts
│   ├── incidents/             # Módulo de incidencias
│   │   ├── incidents.controller.ts
│   │   ├── incidents.service.ts
│   │   └── incidents.module.ts
│   ├── settlements/           # Módulo de conciliaciones
│   │   ├── settlements.controller.ts
│   │   ├── settlements.service.ts
│   │   └── settlements.module.ts
│   ├── onboarding/            # Módulo de onboarding
│   │   ├── onboarding.controller.ts
│   │   ├── onboarding.service.ts
│   │   └── onboarding.module.ts
│   ├── profiles/              # Módulo de perfiles
│   │   ├── profiles.controller.ts
│   │   ├── profiles.service.ts
│   │   └── profiles.module.ts
│   ├── notifications/         # Módulo de notificaciones
│   ├── config/                # Módulo de configuración
│   │   ├── config.controller.ts
│   │   ├── config.service.ts
│   │   └── env.schema.ts
│   ├── email/                 # Módulo de email
│   ├── common/                # Componentes comunes
│   │   ├── auth.middleware.ts
│   │   ├── current-user.decorator.ts
│   │   ├── roles.decorator.ts
│   │   ├── roles.guard.ts
│   │   ├── session.guard.ts
│   │   ├── global-exception.filter.ts
│   │   ├── health.controller.ts
│   │   └── document-upload.service.ts
│   ├── db/                    # Base de datos
│   │   ├── connection.ts
│   │   ├── schema.ts
│   │   └── seed.ts
│   └── utils/                 # Utilidades
│       ├── cloudinary.ts
│       ├── geo.ts
│       └── pagination.ts
└── test/                      # Tests
```

---

## 2.4 Flujo de Datos

### Creación de Pedido (Cliente → Servidor)

```
1. UI (CreateShipmentScreen)
   ↓ formData
2. Hook (useShipments/useCustomerShipments)
   ↓ fetch POST /orders
3. API Layer (no existe shipment-api, usa fetch directo)
   ↓ Request JSON
4. NestJS Controller (OrdersController.create)
   ↓ DTO validation
5. Service (OrdersService.createOrder)
   ↓
6. OrderCreationService.createOrder
   ↓
7. Drizzle ORM → PostgreSQL (orders table)
```

### Tracking en Tiempo Real

```
1. Cliente subscribeToOrder(orderId)
   ↓ socket.emit('order:subscribe')
2. TrackingGateway (WebSocket)
   ↓ socket.join(room)
3. Repartidor envía ubicación POST /tracking/location
   ↓
4. TrackingService.updateLocation
   ↓
5. TrackingGateway.emitLocationUpdate
   ↓ socket.to(room).emit('location_update')
6. Cliente recibe en useTrackingSocket
```

---

## 2.5 Comunicación Cliente-Servidor

### HTTP API

- **Base URL:** `http://localhost:3000/api` (desarrollo)
- **Autenticación:** Cookie de sesión (`credentials: 'include'`)
- **Content-Type:** `application/json`

### WebSocket

- **Path:** `/socket.io`
- **Transport:** polling + websocket
- **Auth:** Cookie de sesión incluida automáticamente

---

## 2.6 Capas de Seguridad

### Cliente

- `SessionProvider` - Manejo de sesión con cookies
- `role-guard.ts` - Protección de rutas por rol
- `expo-secure-store` - Almacenamiento seguro de tokens

### Servidor

- `AuthMiddleware` - Adjunta sesión de Better Auth a `req.session`
- `RolesGuard` - Verifica rol del usuario
- `@Roles()` - Decorador para especificar roles permitidos
- `@CurrentUser()` - Extrae userId del request
- `ThrottlerGuard` - Rate limiting

---

## 2.7 Integraciones Externas

| Servicio | Propósito | Ubicación en código |
|----------|-----------|---------------------|
| **Geoapify** | Geocodificación y búsqueda de direcciones | `client/src/services/geoapify-service.ts`, `server/src/onboarding/geoapify.service.ts` |
| **Cloudinary** | Almacenamiento de imágenes (evidencia de entrega, documentos) | `server/src/utils/cloudinary.ts` |
| **UploadThing** | Upload de archivos (mencionado en DTOs) | No implementado completamente |
| **Expo Push Notifications** | Notificaciones push | `use-notification-handler.ts` |