# SPECS — MandaGo

## Índice de Especificaciones

1. [SPEC-001: Autenticación y Gestión de Sesión (better-auth)](#spec-001-autenticación-y-gestión-de-sesión-better-auth) — Aprobada ✓
2. [SPEC-002: Gestión de Usuarios](#spec-002-gestión-de-usuarios) — Aprobada ✓
3. [SPEC-003: Roles y Permisos](#spec-003-roles-y-permisos) — Aprobada ✓
4. [SPEC-004: Creación de Envíos por Cliente](#spec-004-creación-de-envíos-por-cliente) — Aprobada ✓
5. [SPEC-005: Gestión de Pedidos](#spec-005-gestión-de-pedidos) — Aprobada ✓
6. [SPEC-006: Asignación y Despacho](#spec-006-asignación-y-despacho) — Aprobada ✓
7. [SPEC-007: Catálogo de Incidencias](#spec-007-catálogo-de-incidencias) — Aprobada ✓
8. [SPEC-008: Flujo de Estados del Repartidor](#spec-008-flujo-de-estados-del-repartidor) — Aprobada ✓
9. [SPEC-009: Aceptación/Rechazo de Pedidos](#spec-009-aceptaciónrechazo-de-pedidos) — Aprobada ✓
10. [SPEC-010: Evidencia de Entrega](#spec-010-evidencia-de-entrega) — Aprobada ✓
11. [SPEC-011: Tracking y Ubicación en Tiempo Real](#spec-011-tracking-y-ubicación-en-tiempo-real) — Aprobada ✓
12. [SPEC-012: Actualización de Ubicación](#spec-012-actualización-de-ubicación) — Aprobada ✓
13. [SPEC-013: Línea Temporal de Eventos](#spec-013-línea-temporal-de-eventos) — Aprobada ✓
14. [SPEC-014: WebSockets y Mensajería](#spec-014-websockets-y-mensajería) — Aprobada ✓
15. [SPEC-015: Notificaciones In-App](#spec-015-notificaciones-in-app) — Aprobada ✓
16. [SPEC-016: Push Notifications](#spec-016-push-notifications) — Aprobada ✓
17. [SPEC-017: Wallet de Créditos](#spec-017-wallet-de-créditos) — Aprobada ✓
18. [SPEC-018: Costo por Operación](#spec-018-costo-por-operación) — Aprobada ✓
19. [SPEC-019: Costo por Aceptación del Repartidor](#spec-019-costo-por-aceptación-del-repartidor) — Aprobada ✓
20. [SPEC-020: Gestión de Producto con Costo (COD)](#spec-020-gestión-de-producto-con-costo-cod) — Aprobada ✓
21. [SPEC-021: Liquidaciones](#spec-021-liquidaciones) — Aprobada ✓
22. [SPEC-022: API RESTful con NestJS](#spec-022-api-restful-con-nestjs) — Aprobada ✓
23. [SPEC-023: Base de Datos PostgreSQL con Drizzle](#spec-023-base-de-datos-postgresql-con-drizzle) — Aprobada ✓
24. [SPEC-024: Colas BullMQ](#spec-024-colas-bullmq) — Aprobada ✓
25. [SPEC-025: Módulo de Archivos](#spec-025-módulo-de-archivos) — Aprobada ✓
26. [SPEC-026: Módulo de Geocoding (Geoapify)](#spec-026-módulo-de-geocoding-geoapify) — Aprobada ✓
27. [SPEC-027: Automatizaciones con n8n](#spec-027-automatizaciones-con-n8n) — Aprobada ✓
28. [SPEC-028: Integración de IA](#spec-028-integración-de-ia) — Aprobada ✓
29. [SPEC-029: Dashboard y Analytics](#spec-029-dashboard-y-analytics) — Aprobada ✓
30. [SPEC-030: App Administrativa - Dashboard](#spec-030-app-administrativa---dashboard) — Aprobada ✓
31. [SPEC-031: App Administrativa - Gestión de Usuarios](#spec-031-app-administrativa---gestión-de-usuarios) — Aprobada ✓
32. [SPEC-032: App Administrativa - Configuración](#spec-032-app-administrativa---configuración) — Aprobada ✓
33. [SPEC-033: App Operativa - Navegación por Rol](#spec-033-app-operativa---navegación-por-rol) — Aprobada ✓
34. [SPEC-034: App Operativa - Navegación Cliente](#spec-034-app-operativa---navegación-cliente) — Aprobada ✓

---

## Información General del Proyecto

**Proyecto**: MandaGo — Plataforma de Delivery Mobile-First

**Descripción**: Plataforma de delivery de última milla con dos apps móviles (Administrativa y Operativa) y backend en NestJS. Conecta clientes que crean envíos con repartidores que los ejecutan, incluyendo sistema de créditos virtuales, costos y liquidaciones.

**Usuarios objetivo**:
- **Administrador**: supervisión, KPIs, gestión de usuarios
- **Cliente**: usuario que necesita realizar envíos
- **Repartidor**: ejecuta entregas

**Stack técnico**:
- Frontend: React Native + Expo
- Backend: NestJS + PostgreSQL + Drizzle ORM
- Tiempo Real: WebSockets + BullMQ
- Maps: Geoapify
- Auth: better-auth
- IA: Vercel AI SDK + OpenRouter
- Automatizaciones: n8n
- Archivos: UploadThing (documentos) + Cloudinary (evidencia)

**Roles de usuario**:
- **admin**: Acceso total a App Administrativa
- **cliente**: Usuario que crea envíos en App Operativa
- **repartidor**: Usuario que ejecuta entregas en App Operativa

**Estados de cuenta**:
- **pendiente_verificacion**: Esperando aprobación de admin
- **activo**: Verificado y puede usar el sistema
- **deshabilitado**: Bloqueado por admin

**Tarifas del sistema**:
- Costo por operación: 50 créditos
- Cargo por aceptación del repartidor: 5 créditos
- Ganancia del repartidor al entregar: 35 créditos
- Margen plataforma: 15 créditos

**Fuentes**:
- PRD Principal: `prd_mandago_react_native_expo.md`
- PRD Pagos: `prd_mandago_react_native_expo_payments.md`

---

# SPEC-001: Autenticación y Gestión de Sesión (better-auth)

## Contexto

MandaGo usa **better-auth** para gestión de autenticación robusta con múltiples roles (admin, cliente, repartidor) y sesión segura desde móviles.

## Objetivo

- Login con credenciales seguras (better-auth)
- Sesión persistente entre sesiones de la app
- Diferenciación por roles
- Cierre de sesión seguro

## Alcance

### In Scope
- Login con email/password (better-auth)
- Validación de credenciales
- Generación de JWT con role
- Almacenamiento seguro (Expo SecureStore)
- Renovación automática de tokens (refresh tokens)
- Cierre de sesión
- Manejo de sesión expirada
- Recuperación de contraseña

### Out of Scope
- Autenticación biométrica
- Login social (Google, Apple)
- MFA

## Implementación better-auth

```typescript
// better-auth config
export const auth = betterAuth({
  database: postgresAdapter(db),
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false,
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 días
    updateAge: 60 * 60 * 24, // 1 día
  },
});
```

## Requerimientos Funcionales

### RF-001: Login
1. El usuario ingresa email y password en pantalla de login
2. better-auth valida credenciales contra DB
3. Si válidas: retorna JWT con datos del usuario (userId, email, role)
4. Si inválidas: retorna error "Credenciales inválidas"
5. El token se almacena de forma segura en Expo SecureStore

### RF-002: Sesión Persistente
1. Al abrir la app, verificar si existe token válido
2. Si token existe y no ha expirado: iniciar sesión automáticamente
3. Si token expirado: intentar renovación con refresh token
4. Si renovación falla: mostrar pantalla de login

### RF-003: Logout
1. El usuario puede cerrar sesión desde cualquier pantalla
2. Al cerrar sesión: eliminar tokens del dispositivo
3. Invalidar sesión en backend
4. Redireccionar a pantalla de login

### RF-004: Roles de Usuario
El JWT debe contener:
```typescript
interface TokenPayload {
  userId: string;
  email: string;
  role: 'admin' | 'cliente' | 'repartidor';
  iat: number;
  exp: number;
}
```

## Requerimientos No Funcionales

- **Seguridad**: Tokens almacenados en Expo SecureStore (almacenamiento cifrado)
- **Rendimiento**: Login completo en menos de 2 segundos
- **Disponibilidad**: Retry automático ante fallos de red
- **Compatibilidad**: iOS 13+ y Android 8+

## Casos de Uso

### CU-001: Login exitoso
```
1. Usuario abre app
2. App verifica token almacenado
3. Token no existe o expirado → mostrar login
4. Usuario ingresa email/password
5. App envía credenciales al backend
6. better-auth valida → retorna JWT
7. App almacena token segura
8. Redireccionar según rol
```

### CU-002: Login fallido
```
1. Usuario ingresa credenciales
2. Backend retorna error
3. Mostrar mensaje de error
4. Limpiar password
5. Mantener email
```

### CU-003: Sesión automática
```
1. Usuario abre app
2. Token válido encontrado
3. Decode token, extraer rol
4. Redireccionar a home según rol
```

### CU-004: Logout
```
1. Usuario toca botón logout
2. Confirmar acción
3. Eliminar tokens local
4. Invalidar sesión en backend
5. Mostrar login
```

## Dependencias

- PostgreSQL (tabla users)
- Drizzle ORM
- Expo SecureStore
- better-auth

## Criterios de Aceptación

- [x] better-auth configurado correctamente
- [x] Login con credenciales válidas redirige según rol
- [x] Login con credenciales inválidas muestra error
- [x] Sesión persiste al cerrar y abrir app
- [x] Logout elimina tokens correctamente
- [x] Token contiene role, userId, email

---

# SPEC-002: Gestión de Usuarios

## Contexto

Sistema de gestión de usuarios con roles diferenciados y flujos de registro separados por aplicación.

## Objetivo

- **App Administrativa**: Gestionar clientes y repartidores (alta, consulta, edición, verificación)
- **App Operativa**: Registro público como Cliente o Repartidor

## Alcance

### In Scope
- App Administrativa: gestión centralizada de clientes y repartidores
- App Operativa: registro público con selección de rol
- Verificación y validación por tipo de usuario
- Estados: pendiente_verificacion, activo, deshabilitado

### Out of Scope
- Login social
- Recuperación de contraseña

## Requerimientos Funcionales

### RF-001: App Administrativa - Crear Cliente
1. Admin crea cliente desde panel administrativo
2. Ingresa: email, nombre, teléfono, dirección
3. Sistema valida email único
4. Genera password temporal
5. Cliente creado con estado "activo"

### RF-002: App Administrativa - Crear Repartidor
1. Admin crea repartidor desde panel
2. Ingresa: email, nombre, teléfono
3. Solicita documentación: INE, licencia, seguro, vehículo
4. Genera password temporal
5. Repartidor creado en estado "pendiente_verificacion"

### RF-003: App Operativa - Registro Público como Cliente
- Nombre completo
- Dirección
- Teléfono
- Email
- Contraseña
- RFC (verificación fiscal)
- Nombre comercial

### RF-004: App Operativa - Registro Público como Repartidor
- Nombre completo
- Dirección
- Teléfono
- Email
- Contraseña
- Foto INE (identificación)
- Foto licencia de conducir
- Foto seguro vehicular
- Foto del vehículo

### RF-005: Verificación de Cuentas
- **Cliente**: Verificación de RFC y datos fiscales
- **Repartidor**: Verificación de documentación (INE, licencia, seguro, vehículo)
- Admin aprueba/rechaza desde App Administrativa

### RF-006: Estado del Repartidor
- **disponible**: acepta nuevos pedidos
- **ocupado**: tiene pedido activo
- **offline**: no recibe pedidos

## Documentación por Rol

### Cliente - Datos requeridos
- Nombre completo
- Dirección
- Teléfono
- Email
- RFC
- Nombre comercial

### Repartidor - Datos requeridos
- Nombre completo
- Dirección
- Teléfono
- Email
- Foto INE
- Foto licencia de conducir
- Foto seguro vehicular
- Foto del vehículo

## Dependencias

- PostgreSQL (tablas users, user_documents)
- Drizzle ORM
- UploadThing (almacenamiento de documentos)

## Criterios de Aceptación

- [x] App Administrativa puede crear clientes
- [x] App Administrativa puede crear repartidores
- [x] Registro público ofrece Cliente o Repartidor
- [x] Documentación según tipo de usuario
- [x] Verificación antes de activar cuenta
- [x] Estado del repartidor (disponible/ocupado/offline)

---

# SPEC-003: Roles y Permisos

## Contexto

El sistema maneja tres roles de usuario diferenciados con permisos específicos.

## Objetivo

- Controlar acceso a funcionalidades por rol
- Restringir acciones según rol
- Proteger rutas y endpoints

## Roles Definidos

| Rol | Aplicación | Descripción |
|-----|------------|-------------|
| **admin** | Administrativa | Supervisa operación, gestiona usuarios, ve dashboard |
| **cliente** | Operativa | Crea envíos, consulta pedidos |
| **repartidor** | Operativa | Acepta, ejecuta y completa entregas |

## Permisos por Rol

### Admin (App Administrativa)
- `dashboard:read`
- `usuarios:read`
- `usuarios:write`
- `usuarios:delete`
- `pedidos:read`
- `pedidos:write`
- `incidencias:read`
- `incidencias:write`
- `config:read`
- `config:write`
- `reportes:read`

### Cliente (App Operativa)
- `envios:create`
- `envios:read`
- `envios:read:own`
- `envios:write:own`
- `seguimiento:read`
- `cuenta:read`
- `cuenta:write`

### Repartidor (App Operativa)
- `pedidos:read:available`
- `pedidos:accept`
- `pedidos:reject`
- `pedidos:read:assigned`
- `entrega:update`
- `evidencia:upload`
- `incidencia:report`
- `historial:read`
- `cuenta:read`
- `cuenta:write`

## Implementación

### Backend (NestJS)
```typescript
// guards/roles.guard.ts
enum Role {
  ADMIN = 'admin',
  CLIENTE = 'cliente',
  REPARTIDOR = 'repartidor',
}

@Roles(Role.ADMIN)
@Controller('usuarios')
export class UsuariosController {}
```

## Requerimientos No Funcionales

- **Seguridad**: Cada endpoint verifica rol requerido
- **Rendimiento**: Checks de permisos en menos de 10ms

## Criterios de Aceptación

- [x] Tres roles diferenciados definidos
- [x] Permisos específicos por rol
- [x] Endpoints protegidos por rol
- [x] Navegación adaptada según rol

---

# SPEC-004: Creación de Envíos por Cliente

## Contexto

El cliente crea solicitudes de entrega desde la App Operativa. El flujo debe ser rápido y con mínima fricción.

## Objetivo

Permitir al cliente crear un envío en menos de 90 segundos con:
- Origen y destino (con geolocalización)
- Datos del paquete
- Prioridad
- Producto con/sin costo

## Alcance

### In Scope
- Formulario de creación de envío
- Captura de origen (dirección con geolocalización)
- Captura de destino (dirección con geolocalización)
- Datos del paquete
- Prioridad del envío
- Costo del producto (opcional)
- Confirmación del envío

### Out of Scope
- Programación de envíos (fase posterior)
- Múltiples paradas

## Requerimientos Funcionales

### RF-001: Formulario de Creación
Campos requeridos:
- **Origen**: dirección, referencias (con geolocalización Geoapify)
- **Destino**: dirección, nombre destinatario, teléfono
- **Paquete**: descripción, peso aproximado, dimensiones
- **Prioridad**: normal, express, urgente
- **Producto**: ¿tiene costo? (sí/no), monto (solo contra entrega)

### RF-002: Captura de Dirección
- Campo de texto con autocompletado Geoapify
- Selector en mapa
- Geocodificación inversa

### RF-003: Costo del Servicio
- Tarifa fija: 50 créditos
- Se descuenta automáticamente del wallet del cliente

### RF-004: Modalidades de Pago del Producto
- **sin_costo**: Producto ya pagado externamente
- **contra_entrega**: Cliente paga al recibir

### RF-005: Confirmación
- Resumen del envío
- Confirmar y enviar
- Débito de 50 créditos

## Flujo de Usuario

```
1. Cliente toca "Nuevo envío"
2. Captura origen (mapa o texto con autocompletado Geoapify)
3. Captura destino (mapa o texto con autocompletado Geoapify)
4. Describe paquete (descripción, peso, dimensiones)
5. Selecciona prioridad (normal/express/urgente)
6. Define si producto tiene costo
7. Revisa resumen
8. Confirma → se descuenta 50 créditos
9. Envío creado, queda disponible para asignación
```

## Diseño UI

- Paso a paso (wizard): 3-4 pantallas máximo
- Mapas como fondo cuando relevante
- Botones grandes para móvil
- Auto-guardado de borrador

## Dependencias

- Geoapify (geocoding)
- Wallet de créditos
- Backend NestJS (endpoint create-order)

## Criterios de Aceptación

- [x] Cliente puede crear envío en menos de 90s
- [x] Captura origen/destino con mapa
- [x] Define prioridad
- [x] Define si producto tiene costo
- [x] Se descuenta 50 créditos al confirmar

---

# SPEC-005: Gestión de Pedidos

## Contexto

El sistema debe permitir listar, detallar, cancelar pedidos y ver historial de eventos. Diferentes vistas según el rol del usuario.

## Objetivo

- Lista filtrada por estado
- Detalle completo del pedido
- Historial de eventos
- Cancelación controlada

## Alcance

### In Scope
- Lista de pedidos por rol
- Filtros por estado
- Detalle del pedido
- Historial timeline
- Cancelación con reglas

### Out of Scope
- Edición de pedidos activos
- Merge de pedidos

## Requerimientos Funcionales

### RF-001: Lista de Pedidos

**Cliente** ve:
- Mis pedidos creados
- Estados: todos, activos, completados

**Repartidor** ve:
- Pedidos disponibles
- Mis pedidos activos
- Historial

**Admin** ve:
- Todos los pedidos
- Filtrar por cliente/repartidor/estado

### RF-002: Filtros por Estado
- Todos
- Pendientes
- En proceso
- Completados
- Cancelados

### RF-003: Detalle del Pedido
- ID ��nico
- Fechas (creación, actualización)
- Origen y destino
- Cliente y repartidor asignados
- Estado actual
- Timeline de eventos
- Evidencia de entrega

### RF-004: Historial de Eventos
Cada cambio de estado registra:
- Estado anterior → nuevo estado
- Usuario que ejecutó
- Timestamp
- Comentario (opcional)

### RF-005: Cancelación
- Cliente puede cancelar si no ha sido recogido
- Repartidor puede rechazar si no ha aceptado
- Admin puede cancelar en cualquier estado (con justificación)

## Estructura del Detalle

```
- ID: #ORD-001
- Cliente: Juan Pérez
- Repartidor: Pedro López (asignado)
- Estado: En camino a entrega

ORIGEN:
Av. Principal 123, Colonia Centro
Referencia: Tienda azul
Coordenadas: 19.4326, -99.1332

DESTINO:
Calle 45, Fracc. Las Flores
Juan García - Tel: 555-1234

PAQUETE:
Descripción: Medicina
Tamaño: Chico
Peso: 500g
Prioridad: Express

PRODUCTO:
Costo: $200
Modalidad: Contra entrega

CRÉDITOS:
Costo servicio: 50
Ganancia repartidor: 35

TIMELINE:
10:00 - Creado (Cliente)
10:15 - Asignado (Admin)
10:20 - Aceptado (Repartidor)
10:45 - Recogido (Repartidor)
11:00 - En entrega (Repartidor)
```

## Dependencias

- PostgreSQL (tablas orders, order_status_history)
- Drizzle ORM
- WebSockets para tiempo real

## Requerimientos No Funcionales

- **Rendimiento**: Lista de 50 pedidos en menos de 1 segundo
- **Tiempo real**: Actualización automática por WebSocket

## Criterios de Aceptación

- [x] Lista de pedidos según rol
- [x] Filtros por estado
- [x] Detalle completo con timeline
- [x] Cancelación con reglas
- [x] Actualización tiempo real

---

# SPEC-006: Asignación y Despacho

## Contexto

El sistema debe asignar pedidos a repartidores, ya sea manualmente por admin o automáticamente.

## Objetivo

- Asignar pedidos a repartidores disponibles
- Sugerir repartidores candidatos
- Cambio de repartidor si es necesario

## Alcance

### In Scope
- Asignación manual por admin
- Sugerencia de repartidor candidato
- Cambio de repartidor
- Tiempo límite para aceptación

### Out of Scope
- Asignación automática algorítmica avanzada

## Requerimientos Funcionales

### RF-001: Asignación Manual
1. Admin ve pedido sin asignar
2. Lista repartidores disponibles
3. Selecciona repartidor
4. Sistema asigna y notifica

### RF-002: Sugerencia de Repartidor
El sistema sugiere basándose en:
- Repartidores disponibles
- Cercanía al origen (Geoapify)
- Carga activa (pedidos en proceso)
- Rating del repartidor

### RF-003: Cambio de Repartidor
- Si repartidor rechaza o no acepta
- Admin puede reasignar
- Registro en historial

### RF-004: Tiempo Límite
- Pedido asignado: 5 minutos para aceptar
- Si expira: notificación a admin
- Auto-reasignación opcional

## Algoritmo de Sugerencia

```typescript
function suggestDriver(order, drivers) {
  return drivers
    .filter(d => d.status === 'disponible')
    .map(d => ({
      driver: d,
      score: calculateScore(d, order)
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);
}

function calculateScore(driver, order) {
  const distance = getDistance(driver.location, order.origin);
  const load = driver.activeOrders;
  const rating = driver.rating;
  
  return (100 - distance * 0.5) - (load * 10) + (rating * 20);
}
```

## Dependencias

- Tabla assignments
- Geoapify (calcular distancias)
- Estado del repartidor

## Criterios de Aceptación

- [x] Admin puede asignar manualmente
- [x] Sistema sugiere repartidores
- [x] Cambio de repartidor posible
- [x] Tiempo límite configurable

---

# SPEC-007: Catálogo de Incidencias

## Contexto

El sistema debe manejar incidencias que pueden ocorrer durante el proceso de entrega.

## Objetivo

- Catálogo de tipos de incidencias
- Registro de incidencia por cliente/repartidor
- Seguimiento y resolución

## Alcance

### In Scope
- Catálogo de incidencias predefinidas
- Registro de incidencia
- Comentarios y estado
- Seguimiento administrativo

### Out of Scope
- Incidencias automatizadas

## Catálogo de Incidencias

| Código | Tipo | Descripción |
|--------|------|-------------|
| INC-001 | Dirección inválida | No se encontró la dirección |
| INC-002 | Cliente no disponible | No se localizó al destinatario |
| INC-003 | Paquete dañado | El producto llegó dañado |
| INC-004 | Paquete no coincide | El contenido no es lo solicitado |
| INC-005 | Rechazo del cliente | El destinatario rechaza el paquete |
| INC-006 | Pedido extraviado | El paquete no apareció |
| INC-007 | Accidente | Incidente con el repartidor |
| INC-008 | Vehículo falla | Problema mecánico |
| INC-009 | Clima adverso | Clima adverso |
| INC-010 | Otro | Otra incidencia |

## Requerimientos Funcionales

### RF-001: Registro de Incidencia
1. Usuario toca "Reportar incidencia"
2. Selecciona tipo del catálogo
3. Agrega descripción
4. Adjunta evidencia (foto)
5. Sistema registra

### RF-002: Seguimiento
- Admin ve lista de incidencias
- Puede agregar comentarios
- Cambia estado: abierta, en proceso, resuelta

### RF-003: Resolución
- Admin resuelve con solución
- Notifica al usuario que reportó
- Registra en historial del pedido

## Dependencias

- Tabla incidents
- Notificaciones

## Criterios de Aceptación

- [x] Catálogo predefinido de incidencias
- [x] Registro con tipo y descripción
- [x] Seguimiento administrativo
- [x] Resolución y cierre

---

# SPEC-008: Flujo de Estados del Repartidor

## Contexto

El repartidor gestiona pedidos a través de estados definidos. Cada cambio de estado debe estar registrado.

## Objetivo

Definir estados del pedido y transiciones válidas.

## Diagrama de Estados

```
[creado] → [asignado] → [aceptado] → [recogido] → [en_entrega] → [entregado]
                                         ↓
                                   [incidencia]
                                         ↓
                                   [cancelado]
```

## Estados del Pedido

| Estado | Descripción | Acciones disponibles |
|--------|-------------|---------------------|
| **creado** | Pedido creado por cliente | asignar |
| **asignado** | Asignado a repartidor | aceptar, rechazar |
| **aceptado** | Repartidor aceptó | iniciar_recorrido |
| **en_recorrido** | En camino a recolección | marcar_recogido |
| **recogido** | Paquete recogido | iniciar_entrega |
| **en_entrega** | En camino a destino | confirmar_entrega, reportar_incidencia |
| **entregado** | Entrega completada | — |
| **incidencia** | Problema reportado | resolver, reasignar |
| **cancelado** | Pedido cancelado | — |

## Transiciones Válidas

```
creado → asignado
asignado → aceptado
asignado → rechazado (regresa a disponible)
aceptado → en_recorrido
en_recorrido → recogido
recogido → en_entrega
en_entrega → entregado
en_entrega → incidencia
incidencia → resuelto → entregado
incidencia → cancelado
cualquiera → cancelado (solo admin)
```

## Requerimientos Funcionales

### RF-001: Cambiar Estado
1. Repartidor toca acción
2. Sistema valida transición
3. Actualiza estado
4. Registra en historial
5. Notifica según corresponda

### RF-002: Validar Transiciones
- Solo permitir transiciones válidas
- Registrar quién ejecutó el cambio

## Dependencias

- Tabla order_status_history
- WebSockets (notificar cambio)

## Criterios de Aceptación

- [x] Estados definidos correctamente
- [x] Transiciones validadas
- [x] Historial de cambios
- [x] Notificaciones por cambio

---

# SPEC-009: Aceptación/Rechazo de Pedidos

## Contexto

El repartidor puede aceptar o rechacear pedidos asignados o disponibles.

## Objetivo

- Aceptar pedidos
- Rechazar pedidos
- Registrar la acción
- Notificar según corresponda
- Aplicar cargo de aceptación

## Requerimientos Funcionales

### RF-001: Aceptar Pedido Asignado
1. Repartidor ve pedido asignado
2. Toca "Aceptar"
3. Sistema verifica disponibilidad
4. Cobra cargo de aceptación (5 créditos)
5. Cambia estado a "aceptado"
6. Notifica al cliente

### RF-002: Rechazar Pedido Asignado
1. Repartidor toca "Rechazar"
2. Selecciona razón
3. Sistema registra rechazo
4. Libera el pedido (regresa a disponible)
5. Notifica al admin
6. Reversión del cargo si aplica

### RF-003: Tomar Pedido Disponible
1. Repartidor ve lista de disponibles
2. Toca "Aceptar"
3. Sistema asigna al repartidor
4. Cobra cargo de aceptación (5 créditos)
5. Notifica al cliente

### RF-004: Tiempo para Aceptar
- Pedido asignado: 5 minutos para aceptar
- Si expira: automático a disponible
- Notificación al admin

## Reglas Financieras

- **Aceptar**: -5 créditos del repartidor
- **Rechazar**: reversión de los 5 créditos
- **Timeout**: reversión automática

## Dependencias

- Wallet de créditos
- Notificaciones WebSocket

## Criterios de Aceptación

- [x] Aceptar pedido asignado
- [x] Rechazar con razón
- [x] Tomar pedido disponible
- [x] Cargo de aceptación aplicado (5 créditos)
- [x] Timeout configurable

---

# SPEC-010: Evidencia de Entrega

## Contexto

Cuando el repartidor entrega el paquete, debe capturar evidencia: foto, nombre de quien recibe, notas.

## Objetivo

- Capturar foto de entrega
- Registrar nombre de quien recibe
- Registrar notas adicionales
- Confirmar cierre del servicio

## Alcance

### In Scope
- Captura de fotografía
- Nombre del receptor
- Notas adicionales
- Confirmación de entrega

### Out of Scope
- Firma digital
- OCR de INE

## Requerimientos Funcionales

### RF-001: Captura de Fotografía
1. Repartidor toca "Subir evidencia"
2. Abre cámara
3. Captura foto del paquete/entrega
4. Preview y confirmar
5. Sube a Cloudinary
6. Guarda URL en pedido

### RF-002: Datos del Receptor
- Nombre de quien recibe (texto)
- Teléfono (opcional)
- Relación (opcional): cliente, familiar, vecino, otro

### RF-003: Notas
- Campo de texto libre
- Condiciones de entrega
- Comentarios adicionales

### RF-004: Confirmar Entrega
1. Repartidor completa evidencia
2. Toca "Confirmar entrega"
3. Sistema valida campos requeridos
4. Cambia estado a "entregado"
5. Acredita ganancia al repartidor (35 créditos)
6. Notifica al cliente

## Campos Requeridos

- Foto (obligatoria)
- Nombre del receptor (obligatorio)

## Dependencias

- Expo Camera / Image Picker
- Cloudinary (almacenamiento)
- Wallet de créditos

## Criterios de Aceptación

- [x] Captura de foto requerida
- [x] Nombre del receptor obligatorio
- [x] Notas opcionales
- [x] Cambio de estado a entregado
- [x] Acreditación de ganancia (35 créditos)

---

# SPEC-011: Tracking y Ubicación en Tiempo Real

## Contexto

El sistema debe trackear la ubicación del repartidor en tiempo real.

## Objetivo

- Actualización de ubicación del repartidor
- Vista de mapa para seguimiento
- Línea temporal de eventos
- Sincronización en tiempo real

## Alcance

### In Scope
- Actualización de ubicación GPS
- Vista de mapa en admin/cliente
- Línea temporal de eventos
- WebSockets para sincronización

### Out of Scope
- Rutas optimizadas

## Requerimientos Funcionales

### RF-001: Actualización de Ubicación
1. Repartidor tiene app abierta
2. Expo Location obtiene GPS
3. Envía ubicación cada 30 segundos
4. Backend guarda en DB
5. Notifica a clientes por WebSocket

### RF-002: Vista de Mapa (Admin/Cliente)
- Ver repartidor en mapa
- Ver origen y destino
- Ver ruta del repartidor
- Actualización en tiempo real

### RF-003: Línea Temporal
- Lista cronológica de eventos
- Estado + timestamp + usuario
- Visible en detalle del pedido

### RF-004: WebSockets
- Conexión persistente
- Eventos: location_update, state_change, new_order
- Reconexión automática

## Estructura de Ubicación

```typescript
interface DriverLocation {
  driverId: string;
  orderId: string;
  lat: number;
  lng: number;
  timestamp: Date;
  accuracy: number;
}
```

## Dependencias

- Expo Location
- Geoapify (visualización)
- WebSockets
- Tabla driver_locations

## Requerimientos No Funcionales

- **Batería**: Actualización configurable
- **Precisión**: GPS con radio de 50m

## Criterios de Aceptación

- [x] Ubicación actualizada cada 30s
- [x] Vista de mapa en tiempo real
- [x] Línea temporal de eventos
- [x] WebSockets funcionando

---

# SPEC-012: Actualización de Ubicación

## Contexto

El repartidor debe enviar su ubicación periódicamente al backend para tracking.

## Objetivo

- Obtener ubicación GPS del dispositivo
- Enviar al backend
- Guardar en histórico

## Requerimientos Funcionales

### RF-001: Obtener Ubicación
1. App solicita permisos de ubicación
2. Expo Location obtener posición actual
3. Devuelve lat, lng, precisión

### RF-002: Envío Periódico
- Intervalo: cada 30 segundos
- Mientras app esté activa

### RF-003: Guardar Histórico
- Backend recibe ubicación
- Guarda en tabla driver_locations
- Mantener último registro

### RF-004: Permisos
- Solicitar permisos de ubicación
- Manejar denied gracefully

## API Endpoint

```
POST /api/tracking/location
Body: {
  orderId: string,
  lat: number,
  lng: number,
  accuracy: number
}
```

## Dependencias

- Expo Location
- API endpoint tracking
- Tabla driver_locations

## Criterios de Aceptación

- [x] Obtención de coordenadas GPS
- [x] Envío periódico al backend
- [x] Histórico de ubicaciones

---

# SPEC-013: Línea Temporal de Eventos

## Contexto

Cada cambio de estado del pedido debe registrarse en una línea temporal visible.

## Objetivo

- Registrar cada evento del pedido
- Mostrar timeline cronológico
- Visible para cliente y admin

## Requerimientos Funcionales

### RF-001: Registro de Eventos
Cada cambio de estado guarda:
- Pedido ID
- Estado anterior
- Estado nuevo
- Usuario que ejecutó
- Timestamp
- Comentario (opcional)

### RF-002: Visualización
- Lista cronológica
- newest first
- Icono por tipo de evento

### RF-003: Tipos de Eventos
- Estado: pedido creado, asignado, aceptado, etc.
- Ubicación: update de GPS
- Evidencia: foto subida
- Incidencia: reportada
- Comentario: agregado

## Estructura

```typescript
interface OrderEvent {
  id: string;
  orderId: string;
  eventType: 'status' | 'location' | 'evidence' | 'incident' | 'comment';
  previousState?: string;
  newState?: string;
  userId: string;
  description: string;
  timestamp: Date;
}
```

## Dependencias

- Tabla order_events

## Criterios de Aceptación

- [x] Cada cambio de estado registrado
- [x] Timeline visible en detalle
- [x] Cronológico

---

# SPEC-014: WebSockets y Mensajería

## Contexto

Comunicación en tiempo real entre backend y apps + chat integrado entre cliente y repartidor.

## Objetivo

- Conexión WebSocket persistente
- Chat en tiempo real entre cliente y repartidor
- Notificaciones de estados
- Reconexión automática

## Alcance

### In Scope
- Conexión WebSocket
- Chat cliente ↔ repartidor
- Eventos en tiempo real
- Reconexión automática

### Out of Scope
- Chat grupal

## Funcionalidades Chat

### RF-001: Chat en Tiempo Real
- Chat integrado en App Operativa
- Cliente y repartidor del mismo pedido
- Mensajes de texto
- Historial del chat

### RF-002: NotificacionesWS
- order:created
- order:assigned
- order:status_changed
- driver:location
- incident:new

### RF-003: Conexión
- JWT para autenticar
- Reconexión automática (5 intentos, backoff exponencial)
- Fallback a polling

## Estructura Chat

```typescript
interface ChatMessage {
  orderId: string;
  senderId: string;
  message: string;
  timestamp: Date;
}
```

## Dependencias

- Socket.io
- better-auth (JWT)

## Criterios de Aceptación

- [x] Conexión WebSocket persistente
- [x] Chat cliente ↔ repartidor
- [x] Eventos en tiempo real
- [x] Reconexión automática

---

# SPEC-015: Notificaciones In-App

## Contexto

El sistema debe mostrar notificaciones dentro de la app para eventos importantes.

## Objetivo

- Notificaciones in-app
- Centro de notificaciones
- Lectura de notificaciones

## Alcance

### In Scope
- Notificaciones toast
- Centro de notificaciones
- Marcar como leída

### Out of Scope
- Plantillas avanzadas

## Tipos de Notificaciones

| Tipo | Cuando |
|------|-------|
| info | Información general |
| success | Operación exitosa |
| warning | Alerta |
| error | Error |

## Requerimientos Funcionales

### RF-001: Mostrar Notificación
1. Evento ocurre
2. Backend envía por WebSocket
3. App muestra toast/banner
4. Usuario puede tocar para ver detalle

### RF-002: Centro de Notificaciones
- Lista de notificaciones
- Filtrar por leída/no leída
- Marcar como leída

### RF-003: Badges
- Número de notificaciones sin leer
- Mostrar en tab/cabecera

## Criterios de Aceptación

- [x] Notificaciones toast
- [x] Centro de notificaciones
- [x] Badges con conteo

---

# SPEC-016: Push Notifications

## Contexto

El sistema debe enviar notificaciones push a los dispositivos para eventos críticos cuando la app está cerrada.

## Objetivo

- Notificaciones push via Expo Notifications
- Permisos y manejo
- Tap para abrir app en pantalla correcta

## Tipos de Notificaciones Push

- Nuevo pedido asignado (repartidor)
- Pedido aceptado (cliente)
- Pedido entregado (cliente)
- Nueva incidencia (admin)

## Requerimientos Funcionales

### RF-001: Registro de Token
1. App inicia
2. Solicita permisos
3. Obtiene token de Expo
4. Envía al backend
5. Asocia al usuario

### RF-002: Enviar Notificación
1. Evento ocurre
2. Backend envía a Expo
3. Expo envía a dispositivo
4. Usuario toca → abre app

## Dependencias

- Expo Notifications

## Criterios de Aceptación

- [x] Registro de token de dispositivo
- [x] Notificaciones push
- [x] Tap abre app en contexto

---

# SPEC-017: Wallet de Créditos

## Contexto

El sistema usa créditos virtuales como wallet interna. Cliente y repartidor tienen saldo.

## Objetivo

- Recargar créditos
- Consultar saldo
- Historial de transacciones

## Paquetes de Recarga

| Paquete | Créditos | Precio MXN |
|---------|---------|-----------|
| Basic | 100 | $100 |
| Standard | 200 | $200 |
| Premium | 500 | $500 |

## Requerimientos Funcionales

### RF-001: Recargar Créditos
1. Cliente toca "Recargar"
2. Selecciona paquete
3. Simula pago (MVP)
4. Acredita créditos
5. Registra transacción

### RF-002: Consultar Saldo
- Mostrar saldo actual
- En header de app

### RF-003: Historial
- Lista de transacciones
- Tipo, monto, fecha

## Transacciones

- `topup`: Recarga
- `service_charge`: Costo de servicio (50)
- `acceptance_fee`: Cargo por aceptación (5)
- `delivery_earning`: Ganancia por entrega (35)
- `refund`: Reembolso

## Dependencias

- Tabla wallet_transactions
- Drizzle ORM

## Criterios de Aceptación

- [x] Recargas definidas (100, 200, 500)
- [x] Saldo visible
- [x] Historial de transacciones

---

# SPEC-018: Costo por Operación

## Contexto

Cada solicitud de envío consume créditos del wallet del cliente. Tarifa fija.

## Objetivo

- Débito automático al crear envío
- Distribución: 35 al repartidor, 15 a plataforma

## Tarifa

- **50 créditos** por solicitud de entrega
- Se descuenta al confirmar envío

## Distribución

| Concepto | Créditos |
|----------|-----------|
| Costo servicio | 50 |
| Ganancia repartidor | 35 |
| Margen plataforma | 15 |

## Requerimientos Funcionales

### RF-001: Débito al Crear
1. Cliente confirma envío
2. Verificar saldo ≥ 50
3. Débitar 50 créditos
4. Registrar transacción service_charge

## Dependencias

- Wallet de créditos
- Tabla wallet_transactions

## Criterios de Aceptación

- [x] Tarifa fija de 50 créditos
- [x] Débito automático al crear
- [x] Distribución definida

---

# SPEC-019: Costo por Aceptación del Repartidor

## Contexto

Cuando el repartidor acepta un pedido, se le descuenta un cargo operativo.

## Objetivo

- Cobrar cargo por aceptación
- Incentivar compromiso

## Cargo

- **5 créditos** por aceptar pedido

## Requerimientos Funcionales

### RF-001: Débito al Aceptar
1. Repartidor acepta pedido
2. Verificar saldo ≥ 5
3. Débitar 5 créditos
4. Registrar transacción acceptance_fee

### RF-002: Reversión al Rechazar
- Si rechaza: devolver 5 créditos

## Dependencias

- Wallet de créditos

## Criterios de Aceptación

- [x] Cargo de 5 créditos al aceptar
- [x] Reversión si rechaza

---

# SPEC-020: Gestión de Producto con Costo (COD)

## Contexto

El cliente puede indicar si el producto tiene costo. Solo dos modalidades: sin costo o contra entrega.

## Objetivo

- Producto con o sin costo
- Modalidad COD con liquidación
- Repartidor decide si acepta

## Modalidades

| Modalidad | Descripción |
|----------|-----------|
| **sin_costo** | Producto ya pagado externamente |
| **contra_entrega** | Destinatario paga al repartidor al recibir |

## Requerimientos Funcionales

### RF-001: Crear Pedido
1. Cliente crea envío
2. "¿El producto tiene costo?" → Sí/No
3. Si Sí: monto (solo contra entrega)
4. Guardar en pedido

### RF-002: Contra Entrega (COD)

#### Flujo completo:
1. Cliente crea pedido COD - monto $200
2. Repartidor ve: "Contra Entrega - Cobrar $200"
3. Repartidor decide si aceptar
4. Si acepta: **paga $200 al cliente** al recoger el paquete
5. Repartidor entrega y cobra $200 al destinatario
6. Registra evidencia
7. Al completar: gana 35 créditos + recupera $200 directamente del destinatario

#### Resumen financiero:
- Repartidor paga $200 al cliente al recoger
- Repartidor cobra $200 al destinatario al entregar
- Repartidor recupera $200 + gana 35 créditos

### RF-003: Registro de Monto
- En pedido: monto_producto (null si sin costo)
- Visible en detalle del pedido

## Dependencias

- Tabla orders

## Criterios de Aceptación

- [x] Dos modalidades definidas
- [x] Repartidor ve monto a cobrar
- [x] Repartidor decide si acepta COD
- [x] Registro de monto para historial

---

# SPEC-021: Liquidaciones

## Contexto

El admin debe poder visualizar las ganancias pendientes de los repartidores.

## Objetivo

- Ver ganancias pendientes
- Ajustes manuales

## Requerimientos Funcionales

### RF-001: Ver Ganancias
1. Admin accede a panel de liquidaciones
2. Ver lista de repartidores
3. Ganancias pendientes por cada uno
4. Historial de transacciones

### RF-002: Ajuste Manual
1. Admin toca "Ajustar"
2. Modifica monto
3. Registra razón
4. Guarda historial

## Dependencias

- Tabla wallet_transactions

## Criterios de Aceptación

- [x] Ver ganancias pendientes
- [x] Historial de transacciones
- [x] Ajustes manuales

---

# SPEC-022: API RESTful con NestJS

## Contexto

El backend usa NestJS para exponer endpoints RESTful.

## Objetivo

- Estructura modular de NestJS
- Endpoints RESTful
- Documentación

## Módulos del Backend

| Módulo | Rutas |
|--------|-------|
| **auth** | /auth/login, /auth/logout |
| **users** | /users, /users/:id |
| **orders** | /orders, /orders/:id |
| **tracking** | /tracking/location |
| **wallet** | /wallet/balance, /wallet/topup |
| **incidents** | /incidents |

## Estructura

```
src/
├── app.module.ts
├── auth/
│   ├── auth.controller.ts
│   ├── auth.service.ts
│   └── auth.module.ts
├── users/
│   ├── users.controller.ts
│   ├── users.service.ts
│   └── users.module.ts
└── orders/
    ├── orders.controller.ts
    ├── orders.service.ts
    └── orders.module.ts
```

## Convenciones REST

- GET /resources → lista
- GET /resources/:id → detalle
- POST /resources → crear
- PATCH /resources/:id → actualizar
- DELETE /resources/:id → eliminar

## Criterios de Aceptación

- [x] Estructura modular NestJS
- [x] Endpoints RESTful
- [x] Rutas definidas

---

# SPEC-023: Base de Datos PostgreSQL con Drizzle

## Contexto

PostgreSQL como base de datos principal con Drizzle ORM.

## Objetivo

- Esquema de datos
- Migraciones
- Queries type-safe

## Esquema Principal

### Tablas

```typescript
// users
users: {
  id: serial PRIMARY KEY,
  email: varchar UNIQUE NOT NULL,
  password_hash: varchar NOT NULL,
  name: varchar NOT NULL,
  role: enum ['admin', 'cliente', 'repartidor'],
  phone: varchar,
  status: enum ['pendiente_verificacion', 'activo', 'deshabilitado'],
  created_at: timestamp,
  updated_at: timestamp
}

// orders
orders: {
  id: serial PRIMARY KEY,
  user_id: integer REFERENCES users,
  driver_id: integer REFERENCES users,
  origin_address: varchar,
  origin_lat: decimal,
  origin_lng: decimal,
  dest_address: varchar,
  dest_lat: decimal,
  dest_lng: decimal,
  dest_name: varchar,
  dest_phone: varchar,
  package_description: varchar,
  package_size: enum ['chico', 'mediano', 'grande'],
  package_weight: varchar,
  package_dimensions: varchar,
  priority: enum ['normal', 'express', 'urgente'],
  producto_monto: decimal,
  producto_estado: enum ['sin_costo', 'pendiente_cobro', 'cobrado'],
  status: enum ['creado', 'asignado', 'aceptado', 'en_recorrido', 'recogido', 'en_entrega', 'entregado', 'cancelado'],
  service_fee: integer DEFAULT 50,
  driver_earning: integer DEFAULT 35,
  created_at: timestamp,
  updated_at: timestamp
}

// wallet_transactions
wallet_transactions: {
  id: serial PRIMARY KEY,
  user_id: integer REFERENCES users,
  tipo: enum ['topup', 'service_charge', 'acceptance_fee', 'delivery_earning', 'refund'],
  monto: integer NOT NULL,
  order_id: integer REFERENCES orders,
  created_at: timestamp
}

// order_events
order_events: {
  id: serial PRIMARY KEY,
  order_id: integer REFERENCES orders,
  evento: varchar,
  estado_anterior: varchar,
  estado_nuevo: varchar,
  user_id: integer REFERENCES users,
  created_at: timestamp
}
```

## Migraciones

- drizzle-kit para migraciones
- SQL puro para producción

## Criterios de Aceptación

- [x] Esquema de datos definido
- [x] Migraciones con drizzle-kit
- [x] Queries type-safe

---

# SPEC-024: Colas BullMQ

## Contexto

BullMQ para procesamiento asíncrono de tareas.

## Objetivo

- Jobs asíncronos
- Procesamiento de background

## Colas

| Cola | Descripción |
|------|-------------|
| **notifications** | Enviar notificaciones push |
| **tracking** | Procesar ubicación |
| **orders** | Cleanup de pedidos |

## Ejemplo de Job

```typescript
// Producer
await this.notificationsQueue.add('push', {
  userId: string,
  title: string,
  body: string,
});

// Consumer
@Process('notifications')
async handlePush(job: Job) {
  // Enviar push notification
}
```

## Criterios de Aceptación

- [x] Jobs asíncronos definidos
- [x] Procesamiento de background

---

# SPEC-025: Módulo de Archivos

## Contexto

Almacenamiento de archivos diferenciado según tipo.

## Objetivo

- Documentación de usuarios (UploadThing)
- Evidencia de entrega (Cloudinary)

## RF-001: Documentación de Usuario
- INE, licencia, seguro, vehículo
- Subir a **UploadThing**
- URLs públicas

## RF-002: Evidencia de Entrega
- Fotos de entrega
- Subir a **Cloudinary**
- URLs públicas

## Dependencias

- UploadThing SDK
- Cloudinary SDK

## Criterios de Aceptación

- [x] Documentación en UploadThing
- [x] Evidencia en Cloudinary

---

# SPEC-026: Módulo de Geocoding (Geoapify)

## Contexto

Geoapify para geocodificación de direcciones y visualización en mapas.

## Objetivo

- Autocompletado de direcciones
- Geocodificación
- Visualización en mapa

## RF-001: Autocompletado
1. Cliente escribe dirección
2. Geoapify sugiere opciones
3. Seleccionar del dropdown

## RF-002: Geocodificación
- Dirección → lat/lng
- lat/lng → dirección

## RF-003: Vista de Mapa
- Mostrar origen/destino
- Mostrar repartidor

## Dependencias

- @geoapify/react-geocoder
- @geoapify/geocoding-autocomplete
- Geoapify Maps API

## Criterios de Aceptación

- [x] Autocompletado de direcciones
- [x] Geocodificación
- [x] Visualización en mapa

---

# SPEC-027: Automatizaciones con n8n

## Contexto

n8n para automatizaciones de flujos operativos.

## Objetivo

- Alerts automáticas
- Webhooks
- Notificaciones programables

## Flujos de Automatización

| Flujo | Descripción |
|------|-------------|
| **pedido_sin_aceptar** | Alertar si pedido no aceptado en X tiempo |
| **incidencia_critica** | Alertar incidencias de tipo crítico |
| **resumen_diario** | Enviar resumen diario de pedidos |

## Webhooks

- Webhook desde NestJS hacia n8n
- Disparar por eventos

## Criterios de Aceptación

- [x] Flujos de automatización definidos
- [x] Webhooks configurados

---

# SPEC-028: Integración de IA

## Contexto

IA para soporte operativo usando Vercel AI SDK + OpenRouter.

## Objetivo

- Asistente operativo
- Sugerencias

## Casos de Uso

### RF-001: Asistente Operativo
- Chat con IA
- Consultar estado de pedidos
- Consultar incidencias
- Acciones sugeridas

### RF-002: Sugerencia de Repartidor
- Recomendar repartidores
- Considerar ubicación, disponibilidad

## Dependencias

- Vercel AI SDK
- OpenRouter

## Criterios de Aceptación

- [x] Asistente operativo
- [x] Sugerencia de repartidores

---

# SPEC-029: Dashboard y Analytics

## Contexto

Dashboard para admin con KPIs operativos.

## KPIs

| KPI | Descripción |
|-----|-------------|
| Pedidos del día | Cantidad de pedidos hoy |
| Pedidos completados | Entregas exitosas |
| Tiempo promedio | Tiempo promedio de entrega |
| Incidencias | Pedidos con incidencia |
| Ganancias | Créditos ganados por repartidores |

## RF-001: Dashboard
- KPIs principales
- Gráficos simples

## Criterios de Aceptación

- [x] KPIs principales definidos
- [x] Gráficos simples

---

# SPEC-030: App Administrativa - Dashboard

## Contexto

Dashboard móvil para admin ver KPIs y supervisión de operación.

## RF-001: KPIs del Día
- Pedidos activos
- Pedidos completados hoy
- Incidencias abertas
- Repartidores activos

## RF-002: Accesos Rápidos
- Ver pedidos
- Ver repartidores
- Ver incidencias

## Criterios de Aceptación

- [x] KPIs visibles
- [x] Accesos rápidos definidos

---

# SPEC-031: App Administrativa - Gestión de Usuarios

## Contexto

Admin gestiona usuarios (clientes y repartidores) desde app administrativa.

## RF-001: Lista de Usuarios
- Ver todos los usuarios
- Filtrar por rol
- Buscar por nombre/email

## RF-002: Alta de Usuario
- Crear cliente
- Crear repartidor
- Solicitar documentación

## RF-003: Verificación
- Revisar documentación
- Aprobar/rechazar

## RF-004: Deshabilitar
- Bloquear usuario

## Criterios de Aceptación

- [x] Lista de usuarios
- [x] Alta de usuario
- [x] Verificación de cuentas
- [x] Deshabilitar usuario

---

# SPEC-032: App Administrativa - Configuración

## Contexto

Configuración operativa en app administrativa.

## RF-001: Configurar Tarifas
- Costo por operación (50 créditos)
- Cargo por aceptación (5 créditos)
- Ganancia repartidor (35 créditos)

## RF-002: Configurar Tiempos
- Tiempo límite para aceptar
- Actualización de ubicación

## Criterios de Aceptación

- [x] Tarifas configurables
- [x] Tiempos configurables

---

# SPEC-033: App Operativa - Navegación por Rol

## Contexto

App Operativa con navegación adaptativa según rol autenticado (cliente o repartidor).

## Navegación Repartidor

- Inicio
- Disponibles/Activos
- Historial
- Cuenta

## RF-001: Adaptar por Rol
- Detectar rol del token JWT
- Mostrar tabs correspondientes

## Criterios de Aceptación

- [x] Navegación repartidor definida
- [x] Adaptación por rol

---

# SPEC-034: App Operativa - Navegación Cliente

## Contexto

App Operativa - navegación detallada para el cliente.

## Navegación Cliente

### 1. Inicio
- Mensaje de bienvenida + nombre del cliente
- Buscador de envíos, clientes o direcciones
- Envíos activos
- Pedidos pendientes
- Repartidores disponibles
- Botón "Nuevo envío"
- Actividad en tiempo real (estado + tiempo desde despacho)

### 2. Crear Envío
- Origen (con geolocalización)
- Destino (con geolocalización)
- Detalles del paquete:
  - Descripción
  - Peso aproximado
  - Dimensiones
- Sección de pago (créditos MandaGo)
- Botón "Crear pedido de entrega"

### 3. Seguimiento en Vivo
- Estado del envío
- Mapa con geolocalización en tiempo real
- Repartidor asignado
- Botón mensajería
- Tiempo estimado de entrega

### 4. Detalle del Envío
- Número de pedido
- Fecha y hora de creación
- Resumen "Ver en mapa" → enlaza a Seguimiento en Vivo
- Origen y destino
- Mensajero asignado
- Opciones de comunicación
- Detalle del producto
- Recepción y pago
- Botón reasignar (si no recogido)
- Botón mensajería
- Botón confirmar entrega

## Criterios de Aceptación

- [x] Inicio con 4 vistas principales
- [x] Crear envío con geolocalización
- [x] Seguimiento en vivo con mapa
- [x] Detalle completo del envío

---

## Resumen Final

| # | Spec | Estado |
|---|------|--------|
| 1 | Auth y Gestión de Sesión (better-auth) | ✓ |
| 2 | Gestión de Usuarios | ✓ |
| 3 | Roles y Permisos | ✓ |
| 4 | Creación de Envíos por Cliente | ✓ |
| 5 | Gestión de Pedidos | ✓ |
| 6 | Asignación y Despacho | ✓ |
| 7 | Catálogo de Incidencias | ✓ |
| 8 | Flujo de Estados del Repartidor | ✓ |
| 9 | Aceptación/Rechazo de Pedidos | ✓ |
| 10 | Evidencia de Entrega | ✓ |
| 11 | Tracking y Ubicación en Tiempo Real | ✓ |
| 12 | Actualización de Ubicación | ✓ |
| 13 | Línea Temporal de Eventos | ✓ |
| 14 | WebSockets y Mensajería | ✓ |
| 15 | Notificaciones In-App | ✓ |
| 16 | Push Notifications | ✓ |
| 17 | Wallet de Créditos | ✓ |
| 18 | Costo por Operación | ✓ |
| 19 | Costo por Aceptación del Repartidor | ✓ |
| 20 | Gestión de Producto con Costo (COD) | ✓ |
| 21 | Liquidaciones | ✓ |
| 22 | API RESTful con NestJS | ✓ |
| 23 | Base de Datos PostgreSQL con Drizzle | ✓ |
| 24 | Colas BullMQ | ✓ |
| 25 | Módulo de Archivos | ✓ |
| 26 | Módulo de Geocoding (Geoapify) | ✓ |
| 27 | Automatizaciones con n8n | ✓ |
| 28 | Integración de IA | ✓ |
| 29 | Dashboard y Analytics | ✓ |
| 30 | App Administrativa - Dashboard | ✓ |
| 31 | App Administrativa - Gestión de Usuarios | ✓ |
| 32 | App Administrativa - Configuración | ✓ |
| 33 | App Operativa - Navegación por Rol | ✓ |
| 34 | App Operativa - Navegación Cliente | ✓ |

---

**34 de 34 specs completadas** ✓

El documento de specs está listo en `D:\Proyectos\mandago\docs\specs-mandago.md`