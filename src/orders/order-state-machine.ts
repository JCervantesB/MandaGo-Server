import { ConflictException } from '@nestjs/common';
import type { OrderStatus } from './orders.dto';

const STATE_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  creado: ['disponible', 'asignado', 'cancelado'],
  disponible: ['asignado', 'cancelado'],
  asignado: ['aceptado', 'cancelado', 'creado'],
  aceptado: ['en_recorrido', 'incidencia', 'cancelado'],
  en_recorrido: ['recogido', 'incidencia', 'cancelado'],
  recogido: ['en_entrega', 'incidencia', 'cancelado'],
  en_entrega: ['entregado', 'incidencia', 'cancelado'],
  entregado: [],
  incidencia: ['en_recorrido', 'en_entrega', 'cancelado'],
  cancelado: [],
};

export class OrderStateMachine {
  validateTransition(from: OrderStatus, to: OrderStatus): void {
    const allowed = STATE_TRANSITIONS[from] ?? [];
    if (!allowed.includes(to)) {
      throw new ConflictException(
        `No se permite transición de '${from}' a '${to}'`,
      );
    }
  }

  getAllowedTransitions(from: OrderStatus): OrderStatus[] {
    return STATE_TRANSITIONS[from] ?? [];
  }

  isTerminalState(status: OrderStatus): boolean {
    return STATE_TRANSITIONS[status].length === 0;
  }

  isActiveStatus(status: string): boolean {
    const activeStatuses: OrderStatus[] = [
      'asignado',
      'aceptado',
      'en_recorrido',
      'recogido',
      'en_entrega',
    ];
    return activeStatuses.includes(status as OrderStatus);
  }
}