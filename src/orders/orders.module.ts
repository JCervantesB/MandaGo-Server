import { Module } from '@nestjs/common';
import { OrdersController } from './orders.controller';
import { OrdersDriverController } from './orders.driver.controller';
import { OrdersAdminController } from './orders.admin.controller';
import { OrdersService } from './orders.service';
import { DriverMatcherService } from './driver-matcher.service';
import { TrackingModule } from '../tracking/tracking.module';
import { WalletModule } from '../wallet/wallet.module';
import { ConfigModule } from '../config/config.module';
import { AuthModule } from '../auth/auth.module';
import { OrderCreationService } from './order-creation.service';
import { OrderQueryService } from './order-query.service';
import { OrderWorkflowService } from './order-workflow.service';
import { OrderDeliveryService } from './order-delivery.service';
import { OrderStateMachine } from './order-state-machine';
import { OrderOfferService } from './order-offer.service';
import { OrderExpirationService } from './order-expiration.service';
import { ExpirationCron } from './expiration-cron';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  imports: [TrackingModule, WalletModule, ConfigModule, AuthModule, NotificationsModule],
  controllers: [OrdersController, OrdersDriverController, OrdersAdminController],
  providers: [
    OrdersService,
    DriverMatcherService,
    OrderCreationService,
    OrderQueryService,
    OrderWorkflowService,
    OrderDeliveryService,
    OrderStateMachine,
    OrderOfferService,
    OrderExpirationService,
    ExpirationCron,
  ],
  exports: [OrdersService, DriverMatcherService, OrderOfferService, OrderExpirationService],
})
export class OrdersModule {}