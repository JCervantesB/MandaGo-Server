import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { WalletService } from './wallet.service';
import { SessionGuard } from '../common/session.guard';
import { RolesGuard } from '../common/roles.guard';
import { Roles } from '../common/roles.decorator';

@Controller('admin/credits')
@UseGuards(SessionGuard, RolesGuard)
@Roles('admin')
export class WalletAdminController {
  constructor(private readonly walletService: WalletService) {}

  @Get('transactions')
  async listAllTransactions(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('search') search?: string,
  ) {
    const pageNum = page ? parseInt(page, 10) : 1;
    const limitNum = limit ? parseInt(limit, 10) : 20;
    return this.walletService.listAllTransactions(pageNum, limitNum, search);
  }
}