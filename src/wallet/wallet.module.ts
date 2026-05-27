import { Module } from '@nestjs/common';
import { WalletController } from './wallet.controller';
import { WalletAdminController } from './wallet.admin.controller';
import { WalletService } from './wallet.service';
import { WalletAccountService } from './wallet-account.service';
import { WalletChargesService } from './wallet-charges.service';
import { WalletTopupService } from './wallet-topup.service';
import { WalletTransactionService } from './wallet-transaction.service';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [AuthModule],
  controllers: [WalletController, WalletAdminController],
  providers: [
    WalletService,
    WalletAccountService,
    WalletChargesService,
    WalletTopupService,
    WalletTransactionService,
  ],
  exports: [WalletService],
})
export class WalletModule {}