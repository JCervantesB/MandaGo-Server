# PRD — MVP Plataforma de Delivery Mobile-First con Créditos, Costos y Flujo de Pagos

## Nombre del producto

### Recomendación principal
**MandaGo**

Se mantiene **MandaGo** como nombre recomendado por ser corto, moderno, fácil de recordar y adecuado para un producto logístico mobile-first.

## Resumen ejecutivo

MandaGo es una plataforma de delivery de última milla con dos apps móviles: una **App Administrativa** y una **App Operativa** para **Operadores** y **Repartidores**. El backend se mantiene en **NestJS** y la experiencia del producto se centra en movilidad, tiempo real, simplicidad operativa y trazabilidad.

Esta versión del PRD extiende el MVP para incluir un modelo básico de **créditos virtuales**, **costos del servicio**, **pago del producto** y **liquidación del repartidor**, buscando reducir al mínimo el manejo de efectivo. El principio rector será que el flujo preferente sea **digital o prepagado**, y que el efectivo exista solo como excepción controlada.

## Objetivo del MVP

Validar un sistema de delivery donde:
- El operador puede crear solicitudes de entrega con o sin costo de producto.
- La plataforma cobra el uso del servicio mediante créditos prepagados.
- El repartidor asume un pequeño costo de aceptación y recibe ganancia por entrega exitosa.
- El pago del producto se maneja preferentemente de forma digital, dejando el efectivo como opción secundaria.

## Problema a resolver

En muchos esquemas de mandados y entrega local, los costos de operación, el valor del producto, la comisión del repartidor y la recuperación del dinero se mezclan de forma manual. Esto genera errores, falta de visibilidad, disputas, riesgos de caja y dependencia de efectivo.

El producto necesita un flujo financiero simple, entendible y operable desde móvil, con contabilidad básica de créditos y saldos por usuario, sin intentar resolver desde el inicio una fintech completa.

## Principios del flujo económico

- **Crédito prepago primero**: el acceso al servicio se basa en créditos comprados por adelantado, lo que reduce fricción de cobro por operación y se alinea con modelos prepago/wallet. [web:33][web:34][web:40]
- **Efectivo opcional, no central**: los flujos de efectivo deben ser secundarios, porque el cash on delivery implica conciliación adicional entre repartidor y plataforma. [web:38][web:41][web:44][web:47]
- **Separar conceptos de dinero**: costo del servicio, costo del producto, saldo del usuario, cargo por aceptación y ganancia del repartidor deben modelarse por separado.
- **Transparencia total**: cada movimiento debe registrarse en ledger o historial financiero.
- **Primero control, luego sofisticación**: el MVP debe soportar reglas simples, auditables y fáciles de enseñar en un curso.

## Modelo económico MVP

## 1. Créditos virtuales

La plataforma operará con una **wallet interna de créditos** para operadores y repartidores.

### Recargas disponibles
- Recarga de $100
- Recarga de $200
- Recarga de $500

Estas recargas se convierten a créditos internos según una regla simple definida por administración.

### Regla sugerida de conversión
Para simplificar el MVP:
- **1 crédito = 1 MXN interno de plataforma**

Entonces:
- $100 = 100 créditos
- $200 = 200 créditos
- $500 = 500 créditos

Esta equivalencia facilita la comprensión del sistema, el debugging, la conciliación y la enseñanza en el curso. Los créditos funcionan como saldo prepago, algo común en modelos wallet y consumo prepagado. [web:33][web:34][web:40]

## 2. Costo por operación

Cada solicitud de entrega consumirá un cargo fijo de créditos desde el balance del operador.

### Tarifa base sugerida
- **50 créditos** por solicitud de entrega

### Distribución inicial
- **35 créditos**: ganancia acreditable al repartidor al completar la entrega exitosamente
- **15 créditos**: margen/plataforma, reserva operativa o costo interno del sistema

## 3. Costo por aceptación del repartidor

Cuando un repartidor acepta una entrega, se le descuenta un pequeño cargo operativo.

### Cargo sugerido
- **5 créditos** por aceptación

Este monto puede funcionar como señal de compromiso operativo y filtro básico contra aceptaciones irresponsables. El PRD debe dejar claro que este cargo necesita reglas de reversión cuando la cancelación no sea culpa del repartidor.

## 4. Producto con o sin costo

Al crear la orden, el operador definirá uno de estos escenarios:

### Escenario A — Producto sin cobro al cliente
Se usa cuando el producto ya fue pagado por otro medio o la entrega solo representa transporte/logística.

### Escenario B — Producto con cobro al cliente
Se usa cuando el destinatario debe pagar el producto al momento de recibirlo, o cuando el repartidor debe adelantar el costo del producto para recuperarlo al entregar.

## Separación de conceptos monetarios

Cada orden debe manejar estos campos por separado:
- `service_fee_credits`
- `driver_acceptance_fee_credits`
- `driver_earning_credits`
- `product_amount_mxn`
- `product_payment_mode`
- `product_collection_status`
- `settlement_status`

Esto evita mezclar la monetización de la plataforma con el flujo del producto físico.

## Recomendación principal de flujo operativo

La mejor forma de evitar efectivo es **separar el servicio del producto** y favorecer dos caminos preferentes.

## Flujo preferente 1 — Producto prepagado por cliente o comercio

Este debe ser el flujo principal del MVP.

### Cómo funciona
1. El operador crea la orden.
2. Indica que el producto ya está pagado externamente o que no tiene costo por cobrar.
3. La plataforma descuenta 50 créditos al operador al confirmar la solicitud.
4. El repartidor acepta y se descuentan 5 créditos de su wallet.
5. El repartidor recoge el producto.
6. Entrega al cliente.
7. El sistema acredita 35 créditos al repartidor al confirmar entrega exitosa.

### Ventajas
- No hay manejo de efectivo.
- No hay riesgo de que el repartidor tenga que poner dinero propio.
- La conciliación es simple.
- Es el mejor flujo para el MVP y el curso.

## Flujo preferente 2 — Producto pagado digitalmente dentro o fuera de la plataforma

Este flujo se usa cuando el producto tiene costo, pero se busca evitar efectivo.

### Opción recomendada para MVP
El operador registra el costo del producto, pero el pago debe quedar en alguno de estos estados:
- **Pagado externamente** (transferencia, link, terminal o acuerdo fuera de app)
- **Pagado en wallet/plataforma** (fase posterior si se integra pasarela)

### Cómo funciona
1. El operador crea la orden e indica el valor del producto.
2. Marca el producto como **requiere pago previo**.
3. La orden no puede pasar a estado “lista para recoger” hasta que el pago se confirme.
4. Una vez confirmado el pago, el flujo continúa como una entrega normal.

### Ventajas
- Sigue evitando efectivo.
- Reduce riesgo para el repartidor.
- El valor del producto queda separado del servicio.

## Flujo opcional 3 — Contra entrega (COD) controlado

Este flujo debe existir solo como opción secundaria. En los modelos COD, el repartidor se convierte en recolector de pago y luego hay que conciliar ese dinero con la plataforma o el comercio, lo que añade complejidad y riesgo. [web:38][web:41][web:44][web:47]

### Cómo funciona
1. El operador crea la orden y define el `product_amount_mxn`.
2. Marca el pedido como **cobro contra entrega**.
3. El repartidor realiza la entrega.
4. El cliente paga al repartidor al recibir.
5. El repartidor confirma el monto recibido.
6. La app registra evidencia de cobro.
7. El sistema deja saldo pendiente de liquidación hacia operador/plataforma/comercio según la regla del negocio.

### Reglas mínimas necesarias
- El repartidor debe capturar monto recibido.
- Debe poder anexar evidencia de pago/cobro.
- Debe existir un estado financiero específico de conciliación.
- El admin debe poder registrar liquidación total o parcial.

Los flujos COD normalmente requieren confirmación de cobro y reconciliación posterior, porque “entregado” no siempre significa “cobrado y liquidado”. [web:41][web:44][web:47]

## Flujo que NO se recomienda como principal

No se recomienda que el repartidor pague el producto de su bolsillo de forma habitual. Aunque puede existir como caso especial, crea fricción, riesgo operativo y necesidad de reembolsos o líneas de crédito para drivers. Las plataformas gig y wallets suelen enfatizar pagos digitales, saldos claros y liquidación transparente para reducir disputas y dependencia de efectivo. [web:42][web:46]

Si este caso se quiere conservar, debe quedar como modalidad excepcional:
- `driver_advanced_funds = true`
- monto máximo permitido
- solo para repartidores verificados
- con confirmación explícita del operador
- con reglas de reembolso claras

## Diseño recomendado del flujo financiero

## Opción recomendada para el MVP

Se recomienda implementar **tres bolsas lógicas separadas**:

### 1. Wallet de créditos
Se usa para consumir la plataforma.
- Operador compra créditos.
- Repartidor compra créditos.
- Se descuentan créditos por uso.
- Se acreditan créditos por ganancias del servicio.

### 2. Ledger de producto
Se usa solo para registrar el valor del producto.
- Producto pagado externamente.
- Producto pagado antes de entrega.
- Producto contra entrega.
- Producto adelantado por repartidor.

### 3. Ledger de liquidaciones
Se usa para saber qué dinero está pendiente entre actores.
- Plataforma ↔ repartidor
- Repartidor ↔ operador/comercio
- Cliente ↔ pedido

Esto se parece más a una contabilidad mínima por movimientos, y es mucho más estable que intentar meter todo en un solo saldo.

## Estados financieros de una orden

Además de los estados operativos, la orden debe tener un subestado financiero.

### Sugeridos
- `no_payment_required`
- `product_prepaid`
- `awaiting_customer_payment`
- `cash_collected_by_driver`
- `digital_payment_confirmed`
- `driver_reimbursement_pending`
- `settlement_pending`
- `settled`
- `payment_dispute`

## Reglas de negocio sugeridas

### Créditos
- El operador debe tener créditos suficientes para crear la solicitud.
- El repartidor debe tener créditos suficientes para aceptar una entrega.
- Si no tiene saldo suficiente, no puede aceptar.
- Todas las recargas y cargos deben registrarse como transacciones.

### Entregas
- La ganancia del repartidor solo se acredita al entregar exitosamente.
- Si la orden se cancela antes de recogida, el sistema debe decidir si revierte cargos.
- Si la orden se cancela por culpa de la plataforma u operador, debe revertirse el cargo de aceptación del repartidor.

### Producto con costo
- Si el pedido es prepago, no debe permitir cobro al cliente.
- Si el pedido es COD, debe obligar captura de confirmación de cobro.
- Si el repartidor adelanta producto, debe quedar una cuenta por recuperar.

## UX sugerida en la app del operador

Al crear orden, agregar bloque llamado **Cobro y costos**:

### Inputs
- ¿El producto tiene costo? `Sí / No`
- Monto del producto
- Modalidad de pago del producto:
  - Pagado previamente
  - Pago digital antes de entrega
  - Contra entrega
  - Adelanto por repartidor (solo excepcional)
- Resumen de costo del servicio:
  - Tarifa de servicio: 50 créditos

### Reglas UX
- Si elige “No”, ocultar todo lo referente al monto del producto.
- Si elige “Pagado previamente”, bloquear campos de cobro en entrega.
- Si elige “Contra entrega”, mostrar aviso de conciliación.
- Si elige “Adelanto por repartidor”, mostrar advertencia de riesgo y requerir confirmación.

## UX sugerida en la app del repartidor

### Antes de aceptar
Mostrar:
- Ganancia estimada: 35 créditos
- Cargo por aceptación: 5 créditos
- Si hay cobro de producto al cliente
- Si el pedido requiere solo entrega o también cobro

### En entrega
Si hay cobro al cliente:
- Mostrar monto exacto a cobrar.
- Permitir marcar tipo de cobro: efectivo / digital / mixto.
- Solicitar evidencia opcional/obligatoria según modalidad.

Los flujos COD suelen requerir captura exacta del monto recibido y posterior conciliación, especialmente cuando hay efectivo. [web:38][web:41][web:47]

## Admin Panel — nuevos módulos o vistas

### 1. Créditos
- Recargas
- Ajustes manuales
- Saldo actual por usuario
- Historial de movimientos

### 2. Liquidaciones
- Ganancias pendientes de repartidores
- Saldos pendientes de órdenes COD
- Reembolsos por adelanto del repartidor
- Conciliaciones manuales

### 3. Configuración financiera
- Tarifas fijas
- Cargo por aceptación
- Crédito por entrega exitosa
- Reglas de reversión

## Modelo de datos inicial ampliado

### Entidades nuevas o ampliadas
- `WalletAccount`
- `WalletTransaction`
- `CreditTopUp`
- `OrderCharge`
- `DriverEarning`
- `ProductPayment`
- `SettlementRecord`
- `SettlementAdjustment`

### WalletTransaction tipos sugeridos
- `topup`
- `service_charge`
- `acceptance_fee`
- `delivery_earning`
- `refund`
- `manual_adjustment`
- `penalty`
- `bonus`

## Ejemplo de flujo recomendado

### Caso ideal
- Operador tiene 200 créditos.
- Repartidor tiene 40 créditos.
- Se crea orden de entrega de producto ya pagado.
- Al confirmar la orden, operador pasa de 200 a 150 créditos.
- Repartidor acepta, pasa de 40 a 35 créditos.
- Al entregar, repartidor pasa de 35 a 70 créditos.

Resultado:
- Operador consumió 50 créditos por usar el servicio.
- Repartidor ganó neto 30 créditos en esa orden.
- No hubo efectivo ni conciliación compleja.

## KPIs financieros del MVP

- Recargas por usuario.
- Consumo de créditos por periodo.
- % de órdenes con prepago vs COD.
- Ingresos por tarifa de servicio.
- Créditos acreditados a repartidores.
- Órdenes con saldo pendiente de liquidación.
- Tiempo promedio de conciliación COD.

## Alcance recomendado para el MVP

### Sí incluir
- Wallet de créditos.
- Recargas fijas.
- Cobro fijo por solicitud.
- Cargo fijo por aceptación.
- Ganancia fija del repartidor.
- Pedido con producto sin costo.
- Pedido con producto pagado previamente.
- Pedido con costo y modalidad COD básica.
- Evidencia y conciliación mínima.

### No incluir todavía
- Pasarela financiera compleja.
- Wallet regulada real.
- Retiros instantáneos a banco.
- Split de pagos avanzado.
- Cálculo dinámico de tarifas.
- Crédito revolvente para repartidores.

## Recomendación final de producto

Para amarrar bien la operación, el MVP debe impulsar estos criterios:

1. **El flujo por default debe ser producto ya pagado o pago digital previo**.
2. **El efectivo debe existir solo como modalidad opcional de contra entrega**. [web:38][web:41][web:44]
3. **No hacer que el repartidor pague productos de su bolsillo como flujo principal**. [web:42]
4. **Modelar créditos, producto y liquidación como conceptos separados**.
5. **Registrar cada movimiento financiero como transacción auditable**, algo consistente con modelos wallet prepago y consumo basado en créditos. [web:33][web:34][web:40]

## Siguientes decisiones recomendadas

1. Definir tabla de conversión y paquetes de créditos.
2. Definir reglas exactas de reversión por cancelación.
3. Definir estados financieros de la orden.
4. Diseñar pantallas de wallet, recargas y conciliación.
5. Aterrizar el esquema Drizzle para wallet, ledger y settlement.
