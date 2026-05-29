import {
  pgTable,
  serial,
  varchar,
  timestamp,
  integer,
  decimal,
  pgEnum,
  text,
  boolean,
  jsonb,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

// --- Enums ---

export const roleEnum = pgEnum('role', ['admin', 'cliente', 'repartidor']);
export const userStatusEnum = pgEnum('user_status', [
  'pendiente_verificacion',
  'activo',
  'deshabilitado',
]);
/**
 * Estado operativo del repartidor.
 *
 * Referencia: SPEC-002 RF-006.
 */
export const driverAvailabilityEnum = pgEnum('driver_availability', [
  'disponible',
  'ocupado',
  'offline',
]);
export const orderStatusEnum = pgEnum('order_status', [
  'creado',
  'disponible',
  'asignado',
  'aceptado',
  'en_recorrido',
  'recogido',
  'en_entrega',
  'entregado',
  'incidencia',
  'cancelado',
]);
export const orderAddressTypeEnum = pgEnum('order_address_type', [
  'origen',
  'destino',
]);
export const assignmentStatusEnum = pgEnum('assignment_status', [
  'asignado',
  'aceptado',
  'rechazado',
  'cancelado',
]);
/**
 * Relación del receptor con el destinatario.
 *
 * Referencia: SPEC-010 RF-002.
 */
export const receiverRelationEnum = pgEnum('receiver_relation', [
  'cliente',
  'familiar',
  'vecino',
  'otro',
]);
/**
 * Estado de una incidencia.
 *
 * Referencia: SPEC-007 RF-002/RF-003.
 */
export const incidentStatusEnum = pgEnum('incident_status', [
  'abierta',
  'en_proceso',
  'resuelta',
]);
export const packageSizeEnum = pgEnum('package_size', [
  'chico',
  'mediano',
  'grande',
]);
export const priorityEnum = pgEnum('priority', [
  'normal',
  'express',
  'urgente',
]);
export const productoEstadoEnum = pgEnum('producto_estado', [
  'sin_costo',
  'pendiente_cobro',
  'cobrado',
]);
/**
 * Modo de pago/cobro del producto (separado del costo del servicio).
 *
 * Referencias:
 * - Fase 10: Pago del producto y conciliación
 * - SPEC-020: Gestión de Producto con Costo (COD)
 */
export const productPaymentModeEnum = pgEnum('product_payment_mode', [
  'sin_cobro',
  'prepago',
  'digital_previo',
  'cod',
]);
/**
 * Estado de cobro del producto (a nivel operativo).
 *
 * Nota:
 * - `no_aplica` para órdenes sin costo de producto.
 */
export const productCollectionStatusEnum = pgEnum('product_collection_status', [
  'no_aplica',
  'pendiente',
  'cobrado',
  'fallido',
]);
/**
 * Estado de conciliación administrativa del pago del producto.
 */
export const settlementStatusEnum = pgEnum('settlement_status', [
  'no_aplica',
  'pendiente',
  'conciliado',
]);
export const userDocumentTypeEnum = pgEnum('user_document_type', [
  'rfc',
  'empresa_respaldo',
  'ine',
  'licencia',
  'seguro',
  'vehiculo_foto',
  'antecedentes',
]);
export const transactionTypeEnum = pgEnum('transaction_type', [
  'topup',
  'service_charge',
  'acceptance_fee',
  'delivery_earning',
  'refund',
]);
/**
 * Tipos de cargos/abonos asociados a una orden.
 *
 * Propósito:
 * - Auditar el flujo financiero por orden.
 * - Hacer idempotentes cargos/abonos y permitir reversión por cancelación.
 */
export const orderChargeTypeEnum = pgEnum('order_charge_type', [
  'service_charge',
  'acceptance_fee',
  'delivery_earning',
  'platform_margin',
  'refund',
]);
/**
 * Actor asociado a un cargo/abono de orden.
 *
 * Nota:
 * - `platform` se usa para auditoría (no implica wallet de usuario).
 */
export const orderChargeActorEnum = pgEnum('order_charge_actor', [
  'cliente',
  'repartidor',
  'platform',
]);

// --- Tablas de Autenticación (Better Auth) ---

/**
 * Tabla de usuarios (clientes, repartidores, admins).
 * Integrada con campos requeridos por Better Auth.
 */
export const user = pgTable('user', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('email_verified').notNull(),
  image: text('image'),
  createdAt: timestamp('created_at').notNull(),
  updatedAt: timestamp('updated_at').notNull(),
  // Campos personalizados MandaGo
  role: roleEnum('role').notNull().default('cliente'),
  phone: varchar('phone', { length: 20 }),
  status: userStatusEnum('status').notNull().default('pendiente_verificacion'),
});

export const session = pgTable('session', {
  id: text('id').primaryKey(),
  expiresAt: timestamp('expires_at').notNull(),
  token: text('token').notNull().unique(),
  createdAt: timestamp('created_at').notNull(),
  updatedAt: timestamp('updated_at').notNull(),
  ipAddress: text('ip_address'),
  userAgent: text('user_agent'),
  userId: text('user_id')
    .notNull()
    .references(() => user.id),
});

export const account = pgTable('account', {
  id: text('id').primaryKey(),
  accountId: text('account_id').notNull(),
  providerId: text('provider_id').notNull(),
  userId: text('user_id')
    .notNull()
    .references(() => user.id),
  accessToken: text('access_token'),
  refreshToken: text('refresh_token'),
  idToken: text('id_token'),
  accessTokenExpiresAt: timestamp('access_token_expires_at'),
  refreshTokenExpiresAt: timestamp('refresh_token_expires_at'),
  scope: text('scope'),
  password: text('password'),
  createdAt: timestamp('created_at').notNull(),
  updatedAt: timestamp('updated_at').notNull(),
});

export const verification = pgTable('verification', {
  id: text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: timestamp('expires_at').notNull(),
  createdAt: timestamp('created_at'),
  updatedAt: timestamp('updated_at'),
});

// --- Tablas de Negocio ---

/**
 * Perfil operativo del operador (cliente) para separar identidad (user) de datos de operación.
 *
 * Nota didáctica:
 * - Un usuario “user” contiene datos básicos de autenticación.
 * - El perfil contiene datos dependientes del rol (dirección, RFC, etc.).
 * - La relación es 1:1 (`unique` en userId).
 */
export const customerProfiles = pgTable('customer_profiles', {
  id: serial('id').primaryKey(),
  userId: text('user_id')
    .notNull()
    .references(() => user.id)
    .unique(),
  street: varchar('street', { length: 255 }),
  streetNumber: varchar('street_number', { length: 20 }),
  postalCode: varchar('postal_code', { length: 5 }),
  colony: varchar('colony', { length: 255 }),
  city: varchar('city', { length: 255 }),
  state: varchar('state', { length: 255 }),
  rfc: varchar('rfc', { length: 13 }),
  businessName: varchar('business_name', { length: 255 }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

/**
 * Documentos asociados a un usuario (operador o repartidor).
 *
 * Propósito:
 * - Centralizar documentación requerida para verificación
 * - Permitir reemplazo (idempotencia) vía unique(userId, type).
 *
 */
export const userDocuments = pgTable(
  'user_documents',
  {
    id: serial('id').primaryKey(),
    userId: text('user_id')
      .references(() => user.id)
      .notNull(),
    type: userDocumentTypeEnum('type').notNull(),
    url: text('url').notNull(),
    mimeType: varchar('mime_type', { length: 100 }),
    fileName: varchar('file_name', { length: 255 }),
    sizeBytes: integer('size_bytes'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('user_documents_unique').on(table.userId, table.type),
  ],
);

/**
 * Perfil operativo del repartidor.
 *
 * Campos clave:
 * - `availability`: permite saber si el repartidor puede tomar nuevos pedidos.
 * - URLs de documentos: preparadas para integrarse con un proveedor de archivos.
 *
 */
export const driverProfiles = pgTable('driver_profiles', {
  id: serial('id').primaryKey(),
  userId: text('user_id')
    .notNull()
    .references(() => user.id)
    .unique(),
  street: varchar('street', { length: 255 }),
  streetNumber: varchar('street_number', { length: 20 }),
  postalCode: varchar('postal_code', { length: 5 }),
  colony: varchar('colony', { length: 255 }),
  city: varchar('city', { length: 255 }),
  state: varchar('state', { length: 255 }),
  vehicleType: varchar('vehicle_type', { length: 50 }),
  availability: driverAvailabilityEnum('availability')
    .notNull()
    .default('offline'),
  ineUrl: text('ine_url'),
  driverLicenseUrl: text('driver_license_url'),
  vehiclePhotoUrl: text('vehicle_photo_url'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

/**
 * Tabla de pedidos / órdenes de envío.
 * publicId de 8 dígitos para mostrar al cliente.
 * Se genera aleatoriamente para evitar exponer IDs secuenciales.
 */
export const orders = pgTable('orders', {
  id: serial('id').primaryKey(),
  publicId: varchar('public_id', { length: 8 }).notNull().unique(),
  userId: text('user_id')
    .references(() => user.id)
    .notNull(),
  driverId: text('driver_id').references(() => user.id),

  preferredDriverId: text('preferred_driver_id').references(() => user.id),
  offerExpiresAt: timestamp('offer_expires_at'),

  originAddress: varchar('origin_address', { length: 500 }),
  originLat: decimal('origin_lat'),
  originLng: decimal('origin_lng'),
  destAddress: varchar('dest_address', { length: 500 }),
  destLat: decimal('dest_lat'),
  destLng: decimal('dest_lng'),
  destName: varchar('dest_name', { length: 255 }),
  destPhone: varchar('dest_phone', { length: 20 }),
  packageDescription: varchar('package_description', { length: 500 }),
  packageSize: packageSizeEnum('package_size'),
  packageWeight: varchar('package_weight', { length: 100 }),
  packageDimensions: varchar('package_dimensions', { length: 100 }),
  priority: priorityEnum('priority').default('normal'),
  productoMonto: decimal('producto_monto'),
  productoEstado: productoEstadoEnum('producto_estado').default('sin_costo'),
  productAmountMxn: integer('product_amount_mxn'),
  productPaymentMode: productPaymentModeEnum('product_payment_mode')
    .notNull()
    .default('sin_cobro'),
  productCollectionStatus: productCollectionStatusEnum(
    'product_collection_status',
  )
    .notNull()
    .default('no_aplica'),
  settlementStatus: settlementStatusEnum('settlement_status')
    .notNull()
    .default('no_aplica'),
  status: orderStatusEnum('status').notNull().default('creado'),
  deliveryEvidenceUrl: text('delivery_evidence_url'),
  deliveryReceiverName: varchar('delivery_receiver_name', { length: 255 }),
  deliveryReceiverPhone: varchar('delivery_receiver_phone', { length: 20 }),
  deliveryReceiverRelation: receiverRelationEnum('delivery_receiver_relation'),
  deliveryNotes: varchar('delivery_notes', { length: 1000 }),
  deliveredAt: timestamp('delivered_at'),
  serviceFee: integer('service_fee').default(50),
  driverEarning: integer('driver_earning').default(35),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  reofferedAt: timestamp('reoffered_at'),
  expiresAt: timestamp('expires_at'),
});

/**
 * Registro del pago/cobro del producto asociado a una orden.
 *
 * Nota:
 * - El costo del servicio se gestiona en wallet (créditos). Este es el registro de recargas.
 *
 */
export const productPayments = pgTable('product_payments', {
  id: serial('id').primaryKey(),
  orderId: integer('order_id')
    .references(() => orders.id)
    .notNull()
    .unique(),
  mode: productPaymentModeEnum('mode').notNull(),
  amountMxn: integer('amount_mxn'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

/**
 * Registro de conciliación por orden (pago del producto).
 *
 * Objetivo:
 * - Capturar evidencia y monto cobrado (por repartidor) cuando aplique.
 * - Permitir conciliación mínima desde admin.
 *
 */
export const settlementRecords = pgTable('settlement_records', {
  id: serial('id').primaryKey(),
  orderId: integer('order_id')
    .references(() => orders.id)
    .notNull()
    .unique(),
  status: settlementStatusEnum('status').notNull().default('pendiente'),
  expectedAmountMxn: integer('expected_amount_mxn'),
  collectedAmountMxn: integer('collected_amount_mxn'),
  collectionEvidenceUrl: text('collection_evidence_url'),
  collectedAt: timestamp('collected_at'),
  collectedByUserId: text('collected_by_user_id').references(() => user.id),
  settledAt: timestamp('settled_at'),
  settledByUserId: text('settled_by_user_id').references(() => user.id),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

/**
 * Ajustes manuales para conciliación.
 *
 * Nota:
 * - Se usa para registrar correcciones con razón (faltantes, sobrantes, penalizaciones, etc.).
 */
export const settlementAdjustments = pgTable('settlement_adjustments', {
  id: serial('id').primaryKey(),
  settlementRecordId: integer('settlement_record_id')
    .references(() => settlementRecords.id)
    .notNull(),
  amountMxn: integer('amount_mxn').notNull(),
  reason: varchar('reason', { length: 500 }).notNull(),
  createdByUserId: text('created_by_user_id')
    .references(() => user.id)
    .notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

/**
 * Direcciones normalizadas de una orden.
 *
 * Nota didáctica:
 * - Aunque la tabla `orders` ya contiene campos de dirección, esta tabla permite:
 *   1) Evolucionar el modelo (más campos por dirección),
 *   2) Mantener un historial o múltiples direcciones si se requiere en el futuro.
 */
export const orderAddresses = pgTable('order_addresses', {
  id: serial('id').primaryKey(),
  orderId: integer('order_id')
    .references(() => orders.id)
    .notNull(),
  type: orderAddressTypeEnum('type').notNull(),
  address: varchar('address', { length: 500 }).notNull(),
  lat: decimal('lat'),
  lng: decimal('lng'),
  contactName: varchar('contact_name', { length: 255 }),
  contactPhone: varchar('contact_phone', { length: 20 }),
  referencesText: varchar('references_text', { length: 500 }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Historial de estados de una orden.
export const orderStatusHistory = pgTable('order_status_history', {
  id: serial('id').primaryKey(),
  orderId: integer('order_id')
    .references(() => orders.id)
    .notNull(),
  fromStatus: orderStatusEnum('from_status'),
  toStatus: orderStatusEnum('to_status').notNull(),
  changedByUserId: text('changed_by_user_id').references(() => user.id),
  note: varchar('note', { length: 500 }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Asignaciones de órdenes a repartidores.
export const assignments = pgTable('assignments', {
  id: serial('id').primaryKey(),
  orderId: integer('order_id')
    .references(() => orders.id)
    .notNull()
    .unique(),
  driverId: text('driver_id')
    .references(() => user.id)
    .notNull(),
  assignedByUserId: text('assigned_by_user_id').references(() => user.id),
  status: assignmentStatusEnum('status').notNull().default('asignado'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

/**
 * Histórico de ubicaciones de repartidores por orden.
 *
 * Tracking y ubicación en tiempo real
 * Actualización de ubicación (POST /api/tracking/location)
 */
export const driverLocations = pgTable('driver_locations', {
  id: serial('id').primaryKey(),
  driverId: text('driver_id')
    .references(() => user.id)
    .notNull(),
  orderId: integer('order_id'),
  lat: decimal('lat').notNull(),
  lng: decimal('lng').notNull(),
  accuracy: decimal('accuracy'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Tabla de transacciones de wallet (créditos).
export const walletTransactions = pgTable('wallet_transactions', {
  id: serial('id').primaryKey(),
  userId: text('user_id')
    .references(() => user.id)
    .notNull(),
  tipo: transactionTypeEnum('tipo').notNull(),
  monto: integer('monto').notNull(),
  orderId: integer('order_id').references(() => orders.id),
  providerTransactionId: varchar('provider_transaction_id', { length: 255 }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

/**
 * Cuenta de wallet por usuario.
 *
 * Nota:
 * - Se mantiene un `balance` para lectura rápida.
 * - El historial fuente de verdad es `wallet_transactions`.
 */
export const walletAccounts = pgTable('wallet_accounts', {
  id: serial('id').primaryKey(),
  userId: text('user_id')
    .references(() => user.id)
    .notNull()
    .unique(),
  balance: integer('balance').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

/**
 * Recargas de créditos (MVP).
 *
 * Nota:
 * - Representa la intención/registro de recarga; el saldo se refleja en `wallet_accounts`
 *   y el movimiento en `wallet_transactions`.
 * - `provider` indica el origen del pago (stripe, paypal, mock).
 * - `providerTransactionId` permite rastrear la transacción con el proveedor externo.
 *   Para compras ficticias (mock), se genera un ID único local.
 *
 */
export const creditTopups = pgTable('credit_topups', {
  id: serial('id').primaryKey(),
  userId: text('user_id')
    .references(() => user.id)
    .notNull(),
  packageCredits: integer('package_credits').notNull(),
  amountMxn: integer('amount_mxn').notNull(),
  provider: varchar('provider', { length: 50 }).default('mock'),
  providerTransactionId: varchar('provider_transaction_id', { length: 255 }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

/**
 * Auditoría financiera por orden.
 *
 * Propósito:
 * - Registrar cargos/abonos asociados a una orden (cliente, repartidor y plataforma).
 * - Evitar duplicados con índice único por (orderId, type, actor).
 *
 */
export const orderCharges = pgTable(
  'order_charges',
  {
    id: serial('id').primaryKey(),
    orderId: integer('order_id')
      .references(() => orders.id)
      .notNull(),
    type: orderChargeTypeEnum('type').notNull(),
    actor: orderChargeActorEnum('actor').notNull(),
    actorUserId: text('actor_user_id').references(() => user.id),
    amount: integer('amount').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('order_charges_unique').on(
      table.orderId,
      table.type,
      table.actor,
    ),
  ],
);

/**
 * Ganancias del repartidor por entrega (en créditos).
 *
 * Propósito:
 * - Derivar reportes y futuras liquidaciones con un registro explícito por orden.
 *
 */
export const driverEarnings = pgTable('driver_earnings', {
  id: serial('id').primaryKey(),
  orderId: integer('order_id')
    .references(() => orders.id)
    .notNull()
    .unique(),
  driverId: text('driver_id')
    .references(() => user.id)
    .notNull(),
  credits: integer('credits').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Tabla de eventos de órdenes (timeline).
export const orderEvents = pgTable('order_events', {
  id: serial('id').primaryKey(),
  orderId: integer('order_id')
    .references(() => orders.id)
    .notNull(),
  evento: varchar('evento', { length: 255 }),
  estadoAnterior: varchar('estado_anterior', { length: 50 }),
  estadoNuevo: varchar('estado_nuevo', { length: 50 }),
  userId: text('user_id').references(() => user.id),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

/**
 * Tabla de incidencias vinculadas a una orden.
 *
 * Catálogo de Incidencias
 * Línea Temporal de Eventos
 * Módulo de Archivos (Cloudinary para evidencia opcional)
 */
export const incidents = pgTable('incidents', {
  id: serial('id').primaryKey(),
  orderId: integer('order_id')
    .references(() => orders.id)
    .notNull(),
  code: varchar('code', { length: 20 }).notNull(),
  title: varchar('title', { length: 100 }).notNull(),
  description: varchar('description', { length: 1000 }).notNull(),
  status: incidentStatusEnum('status').notNull().default('abierta'),
  createdByUserId: text('created_by_user_id')
    .references(() => user.id)
    .notNull(),
  resolvedByUserId: text('resolved_by_user_id').references(() => user.id),
  resolutionNote: varchar('resolution_note', { length: 1000 }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  resolvedAt: timestamp('resolved_at'),
});

export const incidentImages = pgTable('incident_images', {
  id: serial('id').primaryKey(),
  incidentId: integer('incident_id')
    .references(() => incidents.id)
    .notNull(),
  imageUrl: text('image_url').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

/**
 * Tabla de notificaciones in-app.
 *
 * Notificaciones In-App
 */
export const notifications = pgTable('notifications', {
  id: serial('id').primaryKey(),
  userId: text('user_id')
    .references(() => user.id)
    .notNull(),
  type: varchar('type', { length: 50 }).notNull(),
  title: varchar('title', { length: 150 }).notNull(),
  body: varchar('body', { length: 1000 }).notNull(),
  data: jsonb('data').$type<Record<string, unknown>>(),
  readAt: timestamp('read_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

/**
 * Tokens de push por usuario (Expo).
 *
 * Nota:
 * - La app móvil registra el token una vez por dispositivo/instalación.
 * - El backend usa estos tokens para enviar push notifications.
 */
export const userPushTokens = pgTable('user_push_tokens', {
  id: serial('id').primaryKey(),
  userId: text('user_id')
    .references(() => user.id)
    .notNull(),
  token: text('token').notNull().unique(),
  platform: varchar('platform', { length: 20 }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

/**
 * Tabla de configuration de costos de servicios.
 *
 * Permite al admin modificar los créditos cobrados por prioridad de envío.
 */
export const serviceFees = pgTable('service_fees', {
  id: serial('id').primaryKey(),
  priority: varchar('priority', { length: 20 }).notNull().unique(),
  credits: integer('credits').notNull(),
  operationFee: integer('operation_fee').notNull().default(5),
  label: varchar('label', { length: 50 }).notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  updatedByUserId: text('updated_by_user_id').references(() => user.id),
});

/**
 * Tabla de canales de chat.
 *
 * Propósito:
 * - Permite a los usuarios interactuar en tiempo real con el repartidor.
 * - Cada canal representa una orden.
 */
export const chatChannels = pgTable('chat_channels', {
  id: serial('id').primaryKey(),
  orderId: integer('order_id')
    .references(() => orders.id)
    .notNull()
    .unique(),
  customerId: text('customer_id')
    .references(() => user.id)
    .notNull(),
  driverId: text('driver_id')
    .references(() => user.id)
    .notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

/**
 * Tabla de mensajes de chat.
 *
 * Propósito:
 * - Almacena los mensajes enviados por los usuarios y el repartidor.
 * - Cada mensaje está asociado a un canal de chat.
 */
export const chatMessages = pgTable('chat_messages', {
  id: serial('id').primaryKey(),
  channelId: integer('channel_id')
    .references(() => chatChannels.id)
    .notNull(),
  senderId: text('sender_id')
    .references(() => user.id)
    .notNull(),
  content: text('content').notNull(),
  imageUrl: text('image_url'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});
