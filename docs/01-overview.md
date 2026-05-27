# 01 - Overview

## 1.1 ¿Qué es MandaGo?

**MandaGo** es una plataforma de logística urbana que permite a usuarios (clientes) crear pedidos de envío y a repartidores aceptar y entregar dichos pedidos. El sistema incluye:

- **App móvil** desarrollada en React Native / Expo
- **Backend API** en NestJS
- **Base de datos** PostgreSQL con Drizzle ORM
- **Comunicación en tiempo real** mediante Socket.IO

---

## 1.2 Objetivo Funcional

La plataforma permite:

1. **Clientes** crear pedidos de envío especificando origen, destino, características del paquete y datos del destinatario
2. **Repartidores** ver pedidos disponibles, aceptarlos, actualizar su estado durante la entrega y confirmar la entrega con evidencia
3. **Administradores** gestionar usuarios, pedidos, repartidores, clientes, incidencias y configuraciones financieras

---

## 1.3 Módulos Principales

### Cliente (App Móvil)

| Módulo | Descripción | Archivos principales |
|--------|-------------|---------------------|
| **Auth** | Login, registro, logout | `client/src/auth/auth-api.ts`, `session-provider.tsx` |
| **Onboarding** | Completar perfil post-registro | `client/src/auth/onboarding-api.ts` |
| **Shipments** | Creación y seguimiento de envíos | `client/src/screens/customer/create-shipment-screen.tsx`, `shipment-detail-screen.tsx` |
| **Tracking** | Ubicación en tiempo real del repartidor | `client/src/hooks/use-tracking-socket.ts`, `services/socket-client.ts` |
| **Wallet** | Consulta de saldo y transacciones | `client/src/hooks/use-wallet.ts` |
| **Chat** | Comunicación con repartidor | `client/src/hooks/use-chat.ts` |
| **Incidencias** | Reporte y consulta de incidencias | `client/src/hooks/use-incidents.ts` |
| **Admin** | Panel administrativo | `client/src/screens/admin/*` |

### Servidor (Backend)

| Módulo | Descripción | Archivos principales |
|--------|-------------|---------------------|
| **Auth** | Autenticación con Better Auth | `server/src/auth/*` |
| **Users** | Gestión de usuarios | `server/src/users/*` |
| **Onboarding** | Completar perfiles | `server/src/onboarding/*` |
| **Orders** | Gestión de pedidos/envíos | `server/src/orders/*` |
| **Tracking** | Ubicación y sockets | `server/src/tracking/*` |
| **Wallet** | Créditos y transacciones | `server/src/wallet/*` |
| **Chat** | Mensajería | `server/src/chat/*` |
| **Incidents** | Incidencias | `server/src/incidents/*` |
| **Settlements** | Conciliación | `server/src/settlements/*` |
| **Config** | Configuraciones | `server/src/config/*` |

---

## 1.4 Roles del Sistema

| Rol | Descripción | Permisos principales |
|-----|-------------|---------------------|
| `admin` | Administrador de la plataforma | Gestionar usuarios, pedidos, configuraciones, ver estadísticas |
| `cliente` | Usuario que crea envíos | Crear pedidos, rastrear, chatear, ver wallet, reportar incidencias |
| `repartidor` | Usuario que entrega pedidos | Ver pedidos disponibles, aceptar/rechazar, actualizar estado, confirmar entrega, ver wallet |

---

## 1.5 Tecnologías Principales

### Cliente

| Tecnología | Versión | Propósito |
|------------|---------|-----------|
| React Native | 0.81.5 | Framework móvil |
| Expo | 54 | Plataforma de desarrollo |
| React Navigation | 7.x | Navegación |
| TanStack Query | 5.x | Gestión de estado async |
| NativeWind | 4.x | Estilos (Tailwind CSS) |
| Socket.IO Client | 4.x | Comunicación en tiempo real |
| Zod | 4.x | Validación de esquemas |
| Expo Secure Store | 14.x | Almacenamiento seguro |
| Expo Location | 19.x | Geolocalización |
| Expo Notifications | 32.x | Push notifications |
| Expo Image Picker | 55.x | Selección de imágenes |
| React Native Maps | 1.20.1 | Mapas |

### Servidor

| Tecnología | Versión | Propósito |
|------------|---------|-----------|
| NestJS | 11.x | Framework backend |
| TypeScript | 5.x | Lenguaje |
| Drizzle ORM | 0.45.x | ORM para PostgreSQL |
| PostgreSQL | 8.20 | Base de datos |
| Better Auth | 1.6.x | Autenticación |
| Socket.IO | 4.x | WebSockets |
| Argon2 | 0.44 | Hashing de contraseñas |
| Cloudinary | 2.x | Almacenamiento de imágenes |
| Nodemailer | 8.x | Envío de emails |
| Zod | 4.x | Validación de DTOs |

---

## 1.6 Estados de Pedido

Los pedidos (orders) pueden tener los siguientes estados:

| Estado | Descripción |
|--------|-------------|
| `creado` | Pedido creado por el cliente, aún no publicado |
| `disponible` | Pedido publicado y visible para repartidores |
| `asignado` | Pedido asignado a un repartidor |
| `aceptado` | Repartidor aceptó el pedido |
| `en_recorrido` | Repartidor en camino al origen |
| `recogido` | Paquete recogido |
| `en_entrega` | En camino al destino |
| `entregado` | Entregado exitosamente |
| `incidencia` | Hubo un problema |
| `cancelado` | Pedido cancelado |

---

## 1.7 Tipos de Paquete

| Tamaño | Valor |
|--------|-------|
| `chico` | Pequeño |
| `mediano` | Mediano |
| `grande` | Grande |

---

## 1.8 Prioridades de Envío

| Prioridad | Descripción |
|-----------|-------------|
| `normal` | Prioridad estándar |
| `express` | Prioridad media |
| `urgente` | Prioridad alta |

---

## 1.9 Estados de Usuario

| Estado | Descripción |
|--------|-------------|
| `pendiente_verificacion` | Usuario registrado pero sin completar onboarding |
| `activo` | Usuario activo y verificado |
| `deshabilitado` | Usuario deshabilitado por el admin |

---

## 1.10 Documentación Previa Detectada

Se encontraron los siguientes archivos de documentación previa en `docs/`:

- `specs-mandago.md` - Especificaciones del proyecto
- `rules_mandago.md` - Reglas del proyecto
- `prd_mandago_react_native_expo.md` - PRD del proyecto
- `prd_mandago_react_native_expo_payments.md` - PRD de pagos
- `plan-de-accion-refactor-cliente-servidor.md` - Plan de refactor
- `plan-refactor-onboarding-users.md` - Plan de refactor onboarding
- `plan-refactor-orders-service.md` - Plan de refactor orders
- `fase-11-registro-secuencia.md` - Documentación de fase 11
- `IMPLEMENTATION_PLAN.md` - Plan de implementación
- `TODOs.md` - Lista de TODOs
- `AGENT_CHECKLIST.md` - Lista de verificación para agentes

Estos documentos fueron revisados y tenidos en cuenta para generar la documentación actual, evitando duplicaciones innecesarias.