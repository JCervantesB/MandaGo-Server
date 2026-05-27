import { Body, Controller, Get, Patch, Req, UseGuards } from '@nestjs/common';
import { ConfigService } from './config.service';
import { SessionGuard } from '../common/session.guard';
import { RolesGuard } from '../common/roles.guard';
import { Roles } from '../common/roles.decorator';
import { IsInt, IsNotEmpty, IsString, Min } from 'class-validator';

class UpdateServiceFeeDto {
  @IsString()
  @IsNotEmpty()
  priority: string;

  @IsInt()
  @Min(1)
  credits: number;

  @IsInt()
  @Min(0)
  operationFee: number;
}

@Controller('config')
@UseGuards(SessionGuard, RolesGuard)
@Roles('admin')
export class ConfigController {
  constructor(private readonly configService: ConfigService) {}

  @Get('service-fees')
  async getServiceFees() {
    return this.configService.getServiceFees();
  }

  @Patch('service-fees')
  async updateServiceFee(@Body() dto: UpdateServiceFeeDto, @Req() req: Request) {
    const userId = (req as any).session?.user?.id ?? '';
    return this.configService.updateServiceFee(dto.priority, dto.credits, dto.operationFee, userId);
  }
}