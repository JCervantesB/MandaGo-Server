# PRD — MVP Plataforma de Delivery Mobile-First con React Native + Expo

## Nombre del producto

### Recomendación principal
**MandaGo**

Se mantiene **MandaGo** como nombre recomendado por ser corto, memorable, moderno y fácil de posicionar. Funciona bien para una marca mobile-first y comunica velocidad, acción y logística urbana.

### Alternativas secundarias
- **MandaNow**
- **MandaFlow**
- **Mandify**
- **Mándalo**

## Resumen del producto

MandaGo es una plataforma de delivery de última milla enfocada en operaciones urbanas, diseñada para conectar solicitudes de envío, operadores logísticos y repartidores independientes dentro de un flujo unificado, trazable y optimizado.

En esta versión del producto, la experiencia será **mobile-first** y estará compuesta por dos aplicaciones móviles desarrolladas en **React Native con Expo**:

1. **App Administrativa**
2. **App Operativa** para **Operadores** y **Repartidores**, compartiendo la misma base de aplicación pero con navegación, permisos, vistas y acciones distintas según el rol.

El backend se mantendrá desacoplado en **NestJS**, con PostgreSQL, Drizzle ORM, Redis, BullMQ, WebSockets, Geoapify, automatizaciones con n8n e integración de IA usando Vercel AI SDK con OpenRouter.

## Objetivo del MVP

Validar una operación de delivery móvil donde un operador puede crear y gestionar envíos desde una app dedicada, mientras que un repartidor acepta, ejecuta y cierra entregas desde una app operativa optimizada para movilidad, todo con trazabilidad en tiempo real y soporte a decisiones mediante automatización e IA.

## Problema a resolver

Muchos negocios y operaciones locales siguen solicitando envíos por WhatsApp, llamadas o procesos manuales. Esto genera errores en captura de datos, poca visibilidad, dificultad para asignar al repartidor adecuado, escasa trazabilidad y una experiencia operativa inconsistente.

Además, cuando las herramientas no están diseñadas específicamente para móvil, el trabajo en campo se vuelve lento, confuso y propenso a errores. El MVP debe resolver esta fricción con interfaces pensadas para uso intensivo desde el teléfono.

## Usuarios objetivo

### 1. Administrador
Supervisa la operación, monitorea KPIs, gestiona usuarios, controla incidencias, define parámetros operativos y mantiene la configuración general del sistema.

### 2. Operador
Solicita el envío, registra el paquete o producto, define origen y destino, monitorea el estado del pedido y actúa como punto operativo responsable del despacho.

### 3. Repartidor
Recibe solicitudes disponibles o asignadas, acepta el servicio, navega a recolección y entrega, reporta incidencias y registra evidencia de cierre.

## Propuesta de valor

- Operación de delivery pensada desde móvil.
- Flujo claro para solicitud, asignación, seguimiento y entrega.
- Una app operativa con lógica flexible para dos roles de campo.
- Administración móvil con foco en supervisión y control.
- Integración de IA y automatizaciones con utilidad operativa real.

## Principios de producto

- **Mobile-first**: todas las decisiones de producto parten del uso real en teléfono.
- **Baja fricción**: el usuario debe completar las tareas críticas con el menor número posible de pasos.
- **Visibilidad operativa**: cada pedido debe tener estados, historial y seguimiento claros.
- **Roles bien delimitados**: operador y repartidor comparten app, pero nunca deben sentir que usan un sistema ambiguo.
- **Tiempo real primero**: el pedido debe reflejar cambios en vivo.
- **UI estilo movilidad**: inspirada en Uber, DiDi y productos de logística de alta frecuencia.

## Alcance del producto

### Aplicación 1 — App Administrativa
Aplicación móvil enfocada en supervisión, control operativo y gestión general.

### Aplicación 2 — App Operativa
Aplicación móvil única para operadores y repartidores, con experiencia adaptativa según rol autenticado.

## Experiencia UX/UI

## Enfoque general

La experiencia debe ser extremadamente intuitiva, rápida y utilizable en contextos de presión. Se priorizarán mapas, tarjetas de acción, estados visibles, CTA claros, navegación corta y formularios asistidos.

La interfaz debe minimizar escritura excesiva, reducir pantallas innecesarias y privilegiar acciones contextuales según el estado del pedido.

## Inspiración UX

La navegación y flujo visual estarán inspirados en plataformas como Uber y DiDi:
- Jerarquía clara de acciones.
- Mapas como capa central cuando aporten contexto.
- Estados del servicio muy visibles.
- Timing y feedback inmediatos.
- Pocas decisiones por pantalla.
- Interacciones optimizadas para pulgar.

## App Administrativa

### Objetivo
Permitir que administradores gestionen la operación sin necesidad de escritorio para tareas principales de supervisión y control.

### Navegación sugerida
- Inicio
- Pedidos
- Repartidores
- Comercios / Operadores
- Incidencias
- Configuración

### Módulos MVP
- Dashboard móvil con KPIs del día.
- Lista y seguimiento de pedidos activos.
- Vista de incidencias.
- Gestión básica de usuarios.
- Configuración básica operativa.
- Visualización de actividad en tiempo real.

## App Operativa

### Enfoque
Una sola app para dos roles:
- **Operador**: crea y monitorea envíos.
- **Repartidor**: ejecuta y completa entregas.

La app debe adaptar tabs, pantallas iniciales, acciones disponibles y reglas de negocio según el rol del usuario autenticado.

### Navegación operador
- Inicio
- Nuevo envío
- Pedidos
- Seguimiento
- Cuenta

### Navegación repartidor
- Inicio
- Disponibles / Activos
- Historial
- Soporte
- Cuenta

## Casos de uso por rol

### Operador
- Crear un nuevo envío.
- Capturar origen, destino y detalles del paquete.
- Seleccionar prioridad del envío.
- Monitorear estado del pedido.
- Consultar repartidor asignado.
- Reportar incidencia.
- Ver evidencia de entrega.

### Repartidor
- Ver pedidos asignados o disponibles.
- Aceptar o rechazar pedido.
- Consultar navegación de ruta.
- Actualizar estado del pedido.
- Reportar problema.
- Subir foto o evidencia de entrega.
- Confirmar cierre del servicio.

## Identidad visual

### Sistema visual base
Se utilizará la identidad **Blue Ribbon**, manteniendo un lenguaje visual limpio, tecnológico, confiable y orientado a operación logística.

### Paleta base
```css
--color-blue-ribbon-50: #edf5ff;
--color-blue-ribbon-100: #d7e8ff;
--color-blue-ribbon-200: #b9d9ff;
--color-blue-ribbon-300: #88c1ff;
--color-blue-ribbon-400: #50a0ff;
--color-blue-ribbon-500: #287bff;
--color-blue-ribbon-600: #1c65ff;
--color-blue-ribbon-700: #0a47eb;
--color-blue-ribbon-800: #0f3abe;
--color-blue-ribbon-900: #133695;
--color-blue-ribbon-950: #11225a;
```

### Aplicación visual sugerida
- Primario: `blue-ribbon-600`
- Pressed/activo: `blue-ribbon-700`
- Fondos suaves: `blue-ribbon-50`
- Tarjetas destacadas: `blue-ribbon-100`
- Titulares y navegación oscura: `blue-ribbon-950`
- Colores semánticos secundarios para éxito, warning y error

## Stack técnico adaptado

## Frontend móvil
- **React Native**
- **Expo**
- **TypeScript**
- Navegación sugerida: **Expo Router** o **React Navigation**
- UI system: componentes base propios + adaptación visual inspirada en **shadcn/ui** para React Native
- Formularios: **React Hook Form + Zod**
- Estado remoto: **TanStack Query**
- Estado local/UI: **Zustand** o store equivalente
- Tiempo real cliente: WebSockets
- Mapas: **Geoapify para React Native / Expo-compatible strategy**
- Notificaciones push: **Expo Notifications**
- Cámara / evidencia: **Expo Camera / Image Picker**
- Ubicación: **Expo Location**

## Backend
- **NestJS**
- **PostgreSQL**
- **Drizzle ORM**
- **Redis + BullMQ**
- **WebSockets**

## Servicios e integraciones
- Auth: **better-auth** adaptado a mobile
- Archivos: **UploadThing**
- Imágenes: **Cloudinary**
- Automatizaciones: **n8n**
- IA: **Vercel AI SDK + OpenRouter**
- Geocoding / mapas: **Geoapify**

## Arquitectura propuesta

### Repositorios / apps sugeridas
- `apps/admin-mobile`
- `apps/ops-mobile`
- `apps/api`
- `apps/worker`
- `apps/automation`
- `packages/ui`
- `packages/config`
- `packages/types`

### Módulos backend
- Auth
- Users
- Roles & permissions
- Orders
- Dispatch
- Driver profile
- Driver location
- Tracking
- Incidents
- Notifications
- Media files
- AI assistant
- Analytics

## Funcionalidades MVP

## 1. Autenticación y sesión
- Login.
- Cierre de sesión.
- Sesión persistente segura.
- Roles diferenciados: admin, operador, repartidor.

## 2. Gestión de usuarios
- Alta de repartidor y operador desde entorno administrativo.
- Perfil básico de usuario.
- Estado del repartidor: disponible, ocupado, offline.

## 3. Creación de envíos por operador
- Alta de envío desde app.
- Captura de origen y destino.
- Datos del destinatario.
- Notas del pedido.
- Tipo de paquete o producto.
- Nivel de prioridad.
- Confirmación del envío.

## 4. Gestión de pedidos
- Lista de pedidos por estado.
- Detalle del pedido.
- Historial de eventos.
- Cancelación controlada.
- Incidencias.

## 5. Asignación y despacho
- Asignación manual inicial.
- Sugerencia de repartidor candidato.
- Cambio de repartidor en caso necesario.
- Tiempo límite para aceptación.

## 6. Flujo del repartidor
Estados mínimos sugeridos:
- Disponible
- Pedido asignado
- Aceptado
- En camino a recolección
- Pedido recogido
- En camino a entrega
- Entregado
- Incidencia
- Cancelado

## 7. Tracking y ubicación
- Actualización periódica de ubicación del repartidor.
- Vista de mapa para seguimiento.
- Línea temporal de eventos.
- Sincronización en tiempo real entre backend y apps.

## 8. Evidencia de entrega
- Captura de fotografía.
- Nota opcional.
- Nombre de quien recibe.
- Fecha/hora de cierre.

## 9. Incidencias
- Registro desde operador o repartidor.
- Catálogo inicial de incidencias.
- Comentarios y estado de resolución.
- Seguimiento administrativo.

## 10. Notificaciones
- Notificaciones in-app.
- Push notifications para eventos clave.
- Alertas operativas automatizadas.

## IA para el MVP

La IA se integrará como soporte real de operación y no solo como elemento demostrativo.

### Casos de uso iniciales
1. **Asistente operativo interno**
   - Ayuda a admins y operadores a consultar estado de pedidos, incidencias y acciones sugeridas.

2. **Sugerencia de asignación**
   - Recomienda repartidores candidatos considerando disponibilidad, cercanía y carga activa.

3. **Resumen automático de incidencias**
   - Sintetiza contexto del problema para revisión rápida.

4. **Asistencia para redacción**
   - Sugiere mensajes operativos claros para soporte, incidencias o seguimiento.

### Casos posteriores
- ETA predictivo.
- Detección de anomalías.
- Asistente de voz para repartidor.
- Automatización semiautónoma de despacho.

## Automatizaciones con n8n

### Flujos MVP sugeridos
- Alertar pedidos sin aceptar.
- Alertar incidencias críticas.
- Enviar resúmenes diarios.
- Generar webhooks hacia integraciones externas.
- Disparar acciones operativas por cambios de estado.

## Requerimientos no funcionales

- Rendimiento sólido en Android e iOS.
- Experiencia usable en redes móviles variables.
- Interfaz mobile-first real.
- Permisos y seguridad por rol.
- Arquitectura escalable y desacoplada.
- Observabilidad mínima para errores, jobs y eventos.
- Buen manejo de reconexión en tiempo real.

## Historias de usuario clave

### Administrador
- Como administrador, quiero monitorear pedidos activos y ver incidencias desde el móvil para supervisar la operación.
- Como administrador, quiero gestionar usuarios y configuraciones clave desde una app dedicada.

### Operador
- Como operador, quiero solicitar un envío rápidamente desde mi teléfono para iniciar la operación sin fricción.
- Como operador, quiero monitorear el avance del pedido y saber quién está asignado.
- Como operador, quiero reportar incidencias y recibir seguimiento.

### Repartidor
- Como repartidor, quiero ver mis entregas disponibles o asignadas claramente.
- Como repartidor, quiero actualizar el estado del servicio en pocos toques.
- Como repartidor, quiero subir evidencia de entrega de forma rápida y confiable.

## KPIs del MVP

- Tiempo promedio de creación de envío.
- Tiempo promedio de asignación.
- Tiempo de aceptación por repartidor.
- Tiempo total de entrega.
- % de entregas exitosas.
- % de pedidos con incidencia.
- Tiempo promedio de resolución.
- Usuarios activos por rol.

## Fuera de alcance inicial

- Wallet y pagos automáticos a repartidores.
- Facturación avanzada.
- Motor avanzado de optimización multirruta.
- Marketplace abierto al cliente final.
- Multi-tenant complejo.
- Soporte offline completo.
- App tablet/web completa como producto primario.

## Modelo de datos inicial

### Entidades principales
- User
- Role
- CustomerProfile
- DriverProfile
- Order
- OrderAddress
- OrderStatusHistory
- Assignment
- DriverLocation
- Incident
- Notification
- FileAsset
- AiConversation
- AutomationLog

## Reglas del negocio

- El operador crea el envío y es responsable de registrar correctamente la información del pedido.
- Un pedido activo solo puede tener un repartidor asignado a la vez.
- Todo cambio de estado debe registrarse en historial.
- El repartidor solo puede actuar sobre pedidos que le pertenecen o estén disponibles para aceptar según reglas del sistema.
- La navegación y permisos de la app operativa cambian según el rol autenticado.

## Navegación propuesta

### App Administrativa
- Inicio
- Pedidos
- Repartidores
- Operadores
- Incidencias
- Ajustes

### App Operativa — Operador
- Inicio
- Nuevo envío
- Pedidos
- Seguimiento
- Cuenta

### App Operativa — Repartidor
- Inicio
- Activos
- Historial
- Soporte
- Cuenta

## Roadmap sugerido

### Fase 1 — Core mobile
- Auth móvil
- Roles
- App operativa base
- Crear envío
- Asignación manual
- Flujo del repartidor
- Tracking básico
- Evidencia de entrega

### Fase 2 — Supervisión y control
- App administrativa
- Incidencias avanzadas
- Push notifications
- Dashboard mejorado

### Fase 3 — Inteligencia operativa
- Asistente operativo
- Resumen automático de incidencias
- Sugerencia inteligente de asignación
- Automatizaciones más ricas

## Riesgos principales

- Complejidad de sesión y permisos al compartir lógica entre operador y repartidor.
- Dificultad de UX si no se distinguen bien contextos y tareas por rol.
- Integración de mapas y tracking en segundo plano dependiendo de restricciones móviles.
- Sobrecarga funcional en la app administrativa si intenta reemplazar demasiado pronto al escritorio.

## Criterios de éxito del MVP

- El operador puede crear un envío desde móvil en menos de 90 segundos.
- El repartidor puede aceptar y completar un pedido con mínima capacitación.
- El sistema refleja cambios de estado y ubicación en tiempo real.
- La evidencia de entrega queda registrada correctamente.
- El administrador puede supervisar la operación móvil sin depender de una laptop para tareas críticas.

## Decisiones siguientes recomendadas

1. Confirmar nombre final.
2. Definir librería exacta de navegación en Expo.
3. Definir estrategia de autenticación móvil con better-auth.
4. Diseñar wireflows por app y por rol.
5. Aterrizar esquema de datos en Drizzle.
6. Definir eventos WebSocket y colas BullMQ.
7. Priorizar funcionalidades del primer sprint.
