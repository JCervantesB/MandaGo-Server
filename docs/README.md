# Documentación Técnica - MandaGo

## Resumen del Proyecto

**MandaGo** es una plataforma de logística y entrega de paquetes que conecta clientes que necesitan enviar paquetes con repartidores disponibles. El sistema está compuesto por:

- **App móvil** (React Native / Expo) para clientes, repartidores y administradores
- **Backend API** (NestJS) con autenticación Better Auth, base de datos PostgreSQL con Drizzle ORM
- **Comunicación en tiempo real** mediante Socket.IO para tracking y chat

---

## Índice de Documentos

| # | Documento | Descripción |
|---|-----------|-------------|
| 01 | [Overview](./01-overview.md) | Descripción general del sistema, módulos y tecnologías |
| 02 | [Arquitectura General](./02-arquitectura-general.md) | Arquitectura cliente-servidor, patrones, capas |
| 03 | [Cliente](./03-cliente.md) | Estructura del cliente, navegación, providers, hooks |
| 04 | [Servidor](./04-server.md) | Estructura del servidor, módulos, controladores, servicios |
| 05 | [Comunicación Cliente-Servidor](./05-comunicacion-cliente-server.md) | APIs, endpoints, autenticación, sockets |
| 06 | [Flujos Operativos](./06-flujos-operativos.md) | Flujos de negocio detectados (auth, pedidos, tracking, etc.) |
| 07 | [Endpoints](./07-endpoints.md) | Lista completa de endpoints del servidor |
| 08 | [Modelos y Entidades](./08-modelos-y-entidades.md) | Entidades del backend, DTOs, tipos del cliente |
| 09 | [Autenticación y Roles](./09-autenticacion-y-roles.md) | Estrategia de auth, tokens, guards, permisos |
| 10 | [Hallazgos y Pendientes](./10-hallazgos-y-pendientes.md) | Inconsistencias, zonas ambiguas, recomendaciones |

---

## Alcance del Análisis

**Framework cliente:** React Native 0.81.5 + Expo 54 + NativeWind (Tailwind CSS) + React Navigation 7

**Framework servidor:** NestJS 11 + TypeScript + Drizzle ORM + PostgreSQL + Better Auth

**Roles detectados:**
- `admin` - Administrador de la plataforma
- `cliente` - Usuario que crea envíos
- `repartidor` - Usuario que entrega envíos

**Módulos funcionales detectados:**
- Autenticación y registro
- Onboarding (perfil de cliente y repartidor)
- Gestión de pedidos/envíos
- Tracking en tiempo real (ubicación del repartidor)
- Chat entre cliente y repartidor
- Wallet (créditos)
- Incidencias
- Conciliación ( settlements)
- Configuración administrativa

---

## Cómo Leer la Documentación

1. **Para entender el sistema general:** comenzar por `01-overview.md` y `02-arquitectura-general.md`
2. **Para desarrollo del cliente:** consultar `03-cliente.md` y `05-comunicacion-cliente-server.md`
3. **Para desarrollo del servidor:** consultar `04-server.md` y `07-endpoints.md`
4. **Para entender flujos de negocio:** consultar `06-flujos-operativos.md`
5. **Para revisar modelos de datos:** consultar `08-modelos-y-entidades.md`

---

## Información de Generación

- **Fecha de generación:** 27 de mayo de 2026
- **Analista:** Agente de documentación técnica
- **Estado del análisis:** Fase 5 completada - Documentación generada

---

## Metodología

Esta documentación fue generada mediante análisis estático del código fuente siguiendo la metodología:

1. **Fase 1:** Descubrimiento del proyecto (estructura, frameworks, docs previas)
2. **Fase 2:** Análisis profundo del cliente (`client/`)
3. **Fase 3:** Análisis profundo del servidor (`server/`)
4. **Fase 4:** Mapeo cliente-servidor y detección de inconsistencias
5. **Fase 5:** Generación de documentación Markdown

**Fuentes consultadas:**
- Código fuente de `client/` y `server/`
- Archivos de configuración (`package.json`, `app.json`, `tsconfig.json`)
- Schema de base de datos (`server/src/db/schema.ts`)
- Documentación previa en `docs/` (especificaciones, planes de implementación)