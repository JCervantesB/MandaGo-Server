import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { OrderExpirationService } from './order-expiration.service';

// Configuración del cron para procesar los pedidos expirados cada minuto.
const CRON_INTERVAL_MS = 60 * 1000;

@Injectable()
export class ExpirationCron implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(ExpirationCron.name);
  private intervalId: NodeJS.Timeout | null = null;

  constructor(private readonly expirationService: OrderExpirationService) {}

  onModuleInit() {
    this.logger.log(`Iniciando cron de expiración de pedidos (cada ${CRON_INTERVAL_MS / 1000} segundos)`);
    this.intervalId = setInterval(async () => {
      try {
        await this.expirationService.processExpiredOrders();
      } catch (error) {
        this.logger.error('Error en el cron de expiración de pedidos', error);
      }
    }, CRON_INTERVAL_MS);
  }

  onModuleDestroy() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.logger.log('Cron de expiración de pedidos detenido');
    }
  }
}
