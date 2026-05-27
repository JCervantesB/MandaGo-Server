# 03 - Cliente

## 3.1 Estructura del Cliente

### Stack Tecnológico

- **Framework:** React Native 0.81.5 + Expo 54
- **Navegación:** React Navigation 7 (Native Stack + Bottom Tabs)
- **Estado global:** React Context + React Query (TanStack Query)
- **Estilos:** NativeWind (Tailwind CSS)
- **Validación:** Zod 4
- **Comunicación HTTP:** Fetch API nativo con `credentials: 'include'`
- **WebSocket:** Socket.IO Client 4
- **Maps:** React Native Maps 1.20.1
- **Location:** Expo Location 19
- **Almacenamiento:** Expo Secure Store 14

---

## 3.2 Entry Point y Providers

### `App.tsx`

```typescript
// Orden de providers (de afuera hacia adentro):
1. GestureHandlerRootView
2. SafeAreaProvider
3. AppQueryProvider (React Query)
4. AppStateProvider
5. GlobalDriverLocationReporter
6. SessionProvider
7. NavigationContainer
8. NotificationHandler
9. RootNavigator
```

**Archivos relacionados:**
- `client/App.tsx`
- `client/src/query/query-provider.tsx`
- `client/src/state/app-state.tsx`
- `client/src/auth/session-provider.tsx`
- `client/src/navigation/root-navigator.tsx`

---

## 3.3 Navegación

### Tipos de Navegación

| Tipo | Uso |
|------|-----|
| **Native Stack** | Navegación principal (pantallas con headers) |
| **Bottom Tabs** | Navegación inferior por rol (Admin, Cliente, Repartidor) |

### Flujo de Navegación según Sesión

```
Sin sesión:
  Landing → Login / Register

Con sesión Admin:
  AdminHome → (AdminOrders, Drivers, Customers, Incidents, Credits, etc.)

Con sesión Cliente/Repartidor + Onboarding incompleto:
  Onboarding

Con sesión Cliente + Onboarding completo:
  ClientHome → (Shipments, CreateShipment, Chats, Wallet, Settings, Incidents)

Con sesión Repartidor + Onboarding completo:
  DeliveryHome → (AvailableOrders, ActiveOrders, Wallet, Settings, Incidents)
```

### Archivos de Navegación

| Archivo | Descripción |
|---------|-------------|
| `client/src/navigation/root-navigator.tsx` | Navegador principal con lógica de routing por rol |
| `client/src/navigation/types.ts` | Tipos `RootStackParamList`, `PublicStackParamList`, etc. |
| `client/src/navigation/index.ts` | Exports |

---

## 3.4 Providers y Contextos

### SessionProvider

**Ubicación:** `client/src/auth/session-provider.tsx`

**Responsabilidad:** Manejo centralizado de la sesión de autenticación con Better Auth.

**Estado:**

```typescript
type SessionState = {
  isLoading: boolean;
  session: AuthSession | null;        // { user: { id, email, name, role } }
  postAuthRole: PostAuthRole | null;  // 'cliente' | 'repartidor'
  onboardingStatus: OnboardingStatus | null;
  refresh: () => Promise<void>;
  logout: () => Promise<void>;
  setPostAuthRole: (role: PostAuthRole) => void;
  clearPostAuthRole: () => void;
};
```

**Métodos principales:**

| Método | Descripción |
|--------|-------------|
| `refresh()` | Recarga sesión desde `/auth/get-session-with-role` y estado de onboarding |
| `logout()` | Cierra sesión y limpia almacenamiento seguro |

**Persistencia:** Usa `expo-secure-store` con keys `mandago.session` y `mandago.onboardingStatus`.

---

### AppStateProvider

**Ubicación:** `client/src/state/app-state.tsx`

**Responsabilidad:** Estado global de la aplicación (no relacionado con auth).

**Estado:**

```typescript
type AppState = {
  isReady: boolean;
  activeOrderIdForTracking: number | null;  // Order ID activo para tracking
  setReady: (value: boolean) => void;
  setActiveOrderIdForTracking: (id: number | null) => void;
};
```

---

### AppQueryProvider

**Ubicación:** `client/src/query/query-provider.tsx`

**Responsabilidad:** Configuración global de React Query.

---

## 3.5 Módulos Funcionales (Screens)

### Pantallas Públicas (sin auth)

| Pantalla | Archivo | Descripción |
|----------|---------|-------------|
| Landing | `screens/public/landing-screen.tsx` | Pantalla de bienvenida |
| Login | `screens/public/login-screen.tsx` | Inicio de sesión |
| Register | `screens/public/register-screen.tsx` | Registro con selección de rol |

### Pantallas de Cliente

| Pantalla | Archivo | Descripción |
|----------|---------|-------------|
| Home | `screens/customer/home-customer-screen.tsx` | Dashboard del cliente |
| CreateShipment | `screens/customer/create-shipment-screen.tsx` | Crear nuevo envío |
| ShipmentsList | `screens/customer/shipments-list-screen.tsx` | Lista de envíos |
| ShipmentDetail | `screens/customer/shipment-detail-screen.tsx` | Detalle de envío |
| Chats | `screens/customer/chats-customer-screen.tsx` | Lista de conversaciones |
| ChatConversation | `screens/customer/chat-conversation-screen.tsx` | Detalle de chat |
| Wallet | `screens/shared/wallet-screen.tsx` | Cartera de créditos |
| Settings | `screens/customer/more-customer-screen.tsx` | Configuración |
| IncidentList | `screens/customer/incident-list-screen.tsx` | Lista de incidencias |
| IncidentDetail | `screens/customer/incident-detail-screen.tsx` | Detalle de incidencia |

### Pantallas de Repartidor

| Pantalla | Archivo | Descripción |
|----------|---------|-------------|
| Home | `screens/delivery/delivery-home-screen.tsx` | Dashboard del repartidor |
| AvailableOrders | `screens/delivery/available-orders-screen.tsx` | Órdenes disponibles |
| OrderFlow | `screens/delivery/delivery-order-flow-screen.tsx` | Flujo de entrega activo |
| DriverChat | `screens/delivery/driver-chat-conversation-screen.tsx` | Chat con cliente |
| DriverIncidents | `screens/delivery/driver-incident-list-screen.tsx` | Lista de incidencias |
| DriverIncidentDetail | `screens/delivery/driver-incident-detail-screen.tsx` | Detalle de incidencia |

### Pantallas de Admin

| Pantalla | Archivo | Descripción |
|----------|---------|-------------|
| Home | `screens/admin/home-admin-screen.tsx` | Dashboard administrativo |
| Orders | `screens/admin/orders-admin-screen.tsx` | Gestión de órdenes |
| Drivers | `screens/admin/drivers-admin-screen.tsx` | Gestión de repartidores |
| Customers | `screens/admin/customers-admin-screen.tsx` | Gestión de clientes |
| Incidents | `screens/admin/incidents-admin-screen.tsx` | Gestión de incidencias |
| Credits | `screens/admin/credits-admin-screen.tsx` | Gestión de créditos |
| ConfigFinance | `screens/admin/config-finance-admin-screen.tsx` | Configuración financiera |
| ClientDetail | `screens/admin/client-detail-admin-screen.tsx` | Detalle de cliente |
| DriverDetail | `screens/admin/driver-detail-admin-screen.tsx` | Detalle de repartidor |
| OrderDetail | `screens/admin/admin-order-detail-screen.tsx` | Detalle de orden |
| Settings | `screens/admin/admin-settings-screen.tsx` | Configuración |
| Chats | `screens/admin/admin-chats-screen.tsx` | Conversaciones |
| ChatConversation | `screens/admin/admin-chat-conversation-screen.tsx` | Chat |

### Pantallas Compartidas

| Pantalla | Archivo | Descripción |
|----------|---------|-------------|
| Onboarding | `screens/shared/onboarding-screen.tsx` | Completar perfil post-registro |
| Settings | `screens/shared/settings-screen.tsx` | Configuración |
| Wallet | `screens/shared/wallet-screen.tsx` | Cartera |
| CreateIncident | `screens/shared/create-incident-screen.tsx` | Crear incidencia |
| IncidentDetail | `screens/shared/incident-detail-screen.tsx` | Detalle de incidencia |

---

## 3.6 Hooks Relevantes

| Hook | Archivo | Descripción |
|------|---------|-------------|
| `useSession` | `auth/session-provider.tsx` | Acceder al estado de sesión |
| `useCustomerShipments` | `hooks/use-customer-shipments.ts` | Obtener envíos del cliente con paginación |
| `useShipments` | `hooks/use-shipments.ts` | Obtener envíos con filtros por estado |
| `useDeliveryOrders` | `hooks/use-delivery-orders.ts` | Órdenes del repartidor |
| `useAvailableOrders` | `hooks/use-delivery-orders.ts` | Órdenes disponibles |
| `useClaimOrder` | `hooks/use-delivery-orders.ts` | Reclamar orden |
| `useUpdateOrderStatus` | `hooks/use-delivery-orders.ts` | Actualizar estado de orden |
| `useTrackingSocket` | `hooks/use-tracking-socket.ts` | Tracking en tiempo real |
| `useChat` | `hooks/use-chat.ts` | Chat |
| `useWallet` | `hooks/use-wallet.ts` | Wallet |
| `useIncidents` | `hooks/use-incidents.ts` | Incidencias |
| `useUserProfile` | `hooks/use-user-profile.ts` | Perfil de usuario |
| `useAddressSearch` | `hooks/use-address-search.ts` | Búsqueda de direcciones (Geoapify) |
| `useCurrentLocation` | `hooks/use-current-location.ts` | Ubicación actual |
| `usePagination` | `hooks/use-pagination.ts` | Paginación genérica |
| `useAdminOrders` | `hooks/use-admin-orders.ts` | Órdenes admin |
| `useAdminTransactions` | `hooks/use-admin-transactions.ts` | Transacciones admin |
| `useClientsList` | `hooks/use-clients-list.ts` | Lista de clientes |
| `useDriversList` | `hooks/use-drivers-list.ts` | Lista de repartidores |
| `useNotificationHandler` | `hooks/use-notification-handler.ts` | Manejo de notificaciones push |

---

## 3.7 API Layer (Servicios)

### auth-api.ts

**Ubicación:** `client/src/auth/auth-api.ts`

**Funciones:**

| Función | Endpoint | Descripción |
|---------|----------|-------------|
| `signUpEmail(input)` | POST `/auth/sign-up/email` | Registro con email |
| `signInEmail(input)` | POST `/auth/sign-in/email` | Login con email |
| `signOut()` | POST `/auth/sign-out` | Logout |
| `getSession()` | GET `/auth/get-session-with-role` | Obtener sesión con rol |

### onboarding-api.ts

**Ubicación:** `client/src/auth/onboarding-api.ts`

**Funciones:**

| Función | Endpoint | Descripción |
|---------|----------|-------------|
| `onboardingSetup(input)` | POST `/onboarding/setup` | Completar registro (rol, teléfono, nombre) |
| `getOnboardingStatus()` | GET `/onboarding/status` | Obtener estado de onboarding |
| `completeClientOnboarding(input)` | POST `/onboarding/complete/client` | Completar perfil cliente |
| `completeDriverOnboarding(input)` | POST `/onboarding/complete/driver` | Completar perfil repartidor |
| `lookupPostalCode(postalCode)` | GET `/onboarding/postal-lookup` | Buscar CP |

### admin-api.ts

**Ubicación:** `client/src/api/admin-api.ts`

**Funciones:**

| Función | Endpoint | Descripción |
|---------|----------|-------------|
| `getClientDetails(userId)` | GET `/users/:id/details` | Detalles de cliente |
| `updateUserStatus(userId, status)` | PATCH `/users/:id/status` | Actualizar estado |
| `rejectUser(userId, reason)` | PATCH `/users/:id/reject` | Rechazar usuario |
| `fetchClientsByStatus(status, page, limit)` | GET `/users/*/paginated` | Listar clientes |
| `fetchDriversByStatus(status, page, limit)` | GET `/users/*/paginated?role=repartidor` | Listar repartidores |

### socket-client.ts

**Ubicación:** `client/src/services/socket-client.ts`

**Clase singleton `SocketClient`:**

| Método | Descripción |
|--------|-------------|
| `connect()` | Conectar al servidor Socket.IO |
| `disconnect()` | Desconectar |
| `subscribeToOrder(orderId)` | Suscribirse a actualizaciones de orden |
| `unsubscribeFromOrder(orderId)` | Cancelar suscripción |
| `joinChatChannel(channelId)` | Unirse a canal de chat |
| `leaveChatChannel(channelId)` | Salir de canal de chat |
| `on(event, callback)` | Escuchar evento |
| `off(event, callback)` | Dejar de escuchar evento |

### geoapify-service.ts

**Ubicación:** `client/src/services/geoapify-service.ts`

**Funciones:**

| Función | Descripción |
|---------|-------------|
| `autocomplete(query)` | Autocompletado de direcciones |
| `reverseGeocode(lat, lng)` | Geocodificación inversa |
| `getRoute(origin, destination)` | Calcular ruta |

---

## 3.8 Tipos Principales

### shipment-types.ts

**Ubicación:** `client/src/types/shipment-types.ts`

**Principales tipos:**

```typescript
interface CustomerShipment {
  id: number;
  publicId: string;
  userId: string;
  driverId: string | null;
  originAddress: string;
  originLat: string;
  originLng: string;
  destAddress: string;
  destLat: string;
  destLng: string;
  destName: string;
  destPhone: string;
  packageDescription: string;
  packageSize: 'chico' | 'mediano' | 'grande';
  priority: 'normal' | 'express' | 'urgente';
  status: OrderStatus;
  // ... más campos
}

interface ShipmentFormData {
  origin: PlaceOption | null;
  destination: PlaceOption | null;
  packageDescription: string;
  packageWeight: number;
  packageSize?: 'chico' | 'mediano' | 'grande';
  packageDimensions?: string;
  priority?: 'normal' | 'express' | 'urgente';
  destName: string;
  destPhone: string;
  productType?: 'sin_costo' | 'contra_entrega';
  productAmount?: number;
  notes?: string;
}
```

### delivery-order.ts

**Ubicación:** `client/src/types/delivery-order.ts`

**Principales tipos:**

```typescript
interface DeliveryOrder {
  id: number;
  publicId: string;
  status: OrderStatus;
  // ... campos de orden para repartidor
}
```

### admin.types.ts

**Ubicación:** `client/src/types/admin.types.ts`

**Principales tipos:**

```typescript
interface Client extends UserListItem {
  status: 'pending_onboarding' | 'active' | 'disabled';
}

interface Driver extends UserListItem {
  status: 'pending_onboarding' | 'active' | 'disabled';
  vehicleType?: string;
}

type ClientStatusFilter = 'pending_onboarding' | 'active' | 'disabled';
type DriverStatusFilter = 'pending_onboarding' | 'active' | 'disabled';
```

---

## 3.9 Componentes Principales

### Por categoría

| Categoría | Componentes |
|-----------|-------------|
| **UI Base** | `FormField`, `FormSubmitButton`, `FormError`, `FormPhoneInput`, `FormLayout` |
| **Customer** | `BottomNavCustomer`, `AddressesStep`, `PackageStep`, `RecipientStep`, `ReviewStep`, `CustomerShipmentBottomSheet`, `CustomerShipmentMap`, `ShipmentCard`, `CustomerStatsKpi`, `StatusTabs`, `PaginationControls` |
| **Delivery** | `BottomNavDelivery`, `DeliveryBottomSheet`, `DriverStatsKpi`, `DriverIncidentAlertBanner`, `FullScreenDeliveryMap` |
| **Admin** | `BottomNavAdmin`, `AdminOrderCard`, `AdminStatsKpi`, `ClientsActive`, `ClientsDisabled`, `ClientsPending`, `DriversActive`, `DriversDisabled`, `DriversPending`, `ServiceFeesEditor`, `QuickAccess`, `Tabs`, `CreditTransactionCard` |
| **Onboarding** | `BusinessForm`, `ClientOnboardingForm`, `DocumentsForm`, `DriverOnboardingForm`, `VehicleForm` |
| **Settings** | `ProfileEditForm`, `ProfileView` |
| **Shipment** | `AddressAutocomplete`, `ShipmentMap` |
| **Shared** | `CreateIncidentForm`, `SharedIncidentDetail`, `OrderDetailContent`, `UserProfileCard`, `EmptyState` |

---

## 3.10 Flujo de Creación de Envío

El flujo de creación de envío se implementa en `CreateShipmentScreen` con los siguientes pasos:

1. **AddressesStep** - Seleccionar origen y destino (mapa + autocompletado)
2. **PackageStep** - Descripción, tamaño, peso y prioridad del paquete
3. **RecipientStep** - Nombre y teléfono del destinatario
4. **ReviewStep** - Revisión final antes de enviar

**Archivos involucrados:**

- `client/src/screens/customer/create-shipment-screen.tsx` (orquestador)
- `client/src/components/customer-components/AddressesStep.tsx`
- `client/src/components/customer-components/PackageStep.tsx`
- `client/src/components/customer-components/RecipientStep.tsx`
- `client/src/components/customer-components/ReviewStep.tsx`
- `client/src/components/customer-components/CustomerShipmentMap.tsx`
- `client/src/components/customer-components/CustomerShipmentBottomSheet.tsx`
- `client/src/services/geoapify-service.ts`
- `client/src/hooks/use-address-search.ts`

---

## 3.11 Notificaciones Push

**Ubicación:** `client/src/hooks/use-notification-handler.ts`

El handler de notificaciones:
1. Solicita permisos al iniciar la app
2. Registra el token Expo Push en el backend
3. Escucha notificaciones entrantes
4. Muestra alertas según el tipo de notificación

**Tipos de notificaciones esperadas:**
- `order:status_change` - Cambio de estado de orden
- `order:new_offer` - Nueva oferta para repartidor
- `chat:message` - Nuevo mensaje de chat