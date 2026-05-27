# Fase 11 — Registro y onboarding (diagramas)

## Secuencia — Usuario sin sesión → Landing → Registro simplificado

```mermaid
sequenceDiagram
  autonumber
  participant U as Usuario
  participant A as App (Expo)
  participant API as Backend (NestJS)
  participant BA as Better Auth
  participant DB as PostgreSQL

  U->>A: Abre la app
  A->>API: GET /api/auth/get-session (credentials)
  API->>BA: Resolver sesión (cookies)
  BA-->>API: session | null
  API-->>A: session | null

  alt Sin sesión
    A-->>U: Landing (CTA Cliente/Repartidor)
    U->>A: Selecciona rol
    A-->>U: Formulario registro (validación en tiempo real)
    U->>A: Envía registro (email/password/nombre)
    A->>API: POST /api/auth/sign-up/email
    API->>BA: Crear user + account + session
    BA->>DB: INSERT user/account/session
    BA-->>API: OK + Set-Cookie
    API-->>A: OK
    A->>API: POST /api/onboarding/setup (rol/teléfono/nombre)
    API->>DB: UPDATE user (role/phone/status)
    API->>DB: INSERT Customer_profiles o driver_profiles
    API-->>A: OK
    A-->>U: Acceso limitado (sesión provisional)
  end
```

## Secuencia — Completar registro (según rol) (pendiente)

```mermaid
sequenceDiagram
  autonumber
  participant U as Usuario
  participant A as App (Expo)
  participant API as Backend (NestJS)
  participant DB as PostgreSQL

  U->>A: Entra con sesión provisional
  A->>API: GET /api/auth/get-session
  API-->>A: session (role/status)

  alt Rol Cliente (Operador)
    A-->>U: Formulario completar registro (empresa)
    U->>A: Sube documentos y datos fiscales
    A->>API: POST /api/onboarding/Customer/complete
    API->>DB: UPDATE Customer_profiles + user_documents
    API-->>A: OK
  else Rol Repartidor
    A-->>U: Formulario completar registro (repartidor)
    U->>A: Sube documentos personales/vehiculares
    A->>API: POST /api/onboarding/driver/complete
    API->>DB: UPDATE driver_profiles + user_documents
    API-->>A: OK
  end
```

## Secuencia — Expiración de registro provisional (7 días) (pendiente)

```mermaid
sequenceDiagram
  autonumber
  participant JOB as BullMQ Worker
  participant DB as PostgreSQL
  participant N as Notifications

  JOB->>DB: Buscar usuarios pendientes con >7 días
  alt Aún pendiente
    JOB->>DB: Eliminar user + dependencias (account/session/docs)
    JOB->>N: Notificación (opcional)
  else Ya verificado
    JOB-->>JOB: No-op
  end
```

