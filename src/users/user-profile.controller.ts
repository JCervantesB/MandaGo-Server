import { Body, Controller, Get, Patch, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { AuthService } from '../auth/auth.service';
import { UsersService } from './users.service';
import { SessionGuard } from '../common/session.guard';
import { IsOptional, IsString } from 'class-validator';

class UpdateClientProfileDto {
  @IsString()
  @IsOptional()
  street?: string;

  @IsString()
  @IsOptional()
  streetNumber?: string;

  @IsString()
  @IsOptional()
  postalCode?: string;

  @IsString()
  @IsOptional()
  colony?: string;

  @IsString()
  @IsOptional()
  city?: string;

  @IsString()
  @IsOptional()
  state?: string;

  @IsString()
  @IsOptional()
  rfc?: string;

  @IsString()
  @IsOptional()
  businessName?: string;

  @IsString()
  @IsOptional()
  phone?: string;
}

class UpdateDriverProfileDto {
  @IsString()
  @IsOptional()
  street?: string;

  @IsString()
  @IsOptional()
  streetNumber?: string;

  @IsString()
  @IsOptional()
  postalCode?: string;

  @IsString()
  @IsOptional()
  colony?: string;

  @IsString()
  @IsOptional()
  city?: string;

  @IsString()
  @IsOptional()
  state?: string;

  @IsString()
  @IsOptional()
  vehicleType?: string;

  @IsString()
  @IsOptional()
  phone?: string;
}

@Controller('users/profile')
@UseGuards(SessionGuard)
export class UserProfileController {
  constructor(
    private readonly authService: AuthService,
    private readonly usersService: UsersService,
  ) {}

  @Get('me')
  async getMyProfile(@Req() req: Request) {
    const headers = new Headers();
    for (const [key, value] of Object.entries(req.headers)) {
      if (value && typeof value === 'string') {
        headers.set(key, value);
      }
    }
    const session = await this.authService.getSessionWithRole(headers) as { user?: { id?: string } } | null;
    const userId = session?.user?.id;
    if (!userId) return null;
    return this.usersService.getClientDetails(userId);
  }

  @Patch('me')
  async updateMyProfile(@Req() req: Request, @Body() body: any) {
    const headers = new Headers();
    for (const [key, value] of Object.entries(req.headers)) {
      if (value && typeof value === 'string') {
        headers.set(key, value);
      }
    }
    const session = await this.authService.getSessionWithRole(headers) as { user?: { id?: string } } | null;
    const userId = session?.user?.id;
    if (!userId) return null;

    const user = await this.usersService.findById(userId);
    if (!user) return null;

    const { phone, name, ...profileData } = body;
    let updated = false;

    if (name !== undefined && name !== user.name) {
      await this.usersService.updateUserName(userId, name);
      updated = true;
    }
    if (phone !== undefined) {
      await this.usersService.updateUserPhone(userId, phone);
      updated = true;
    }

    if (user.role === 'cliente') {
      const profileResult = await this.usersService.updateCustomerProfile(userId, profileData);
      if (profileResult) updated = true;
      if (updated) return this.usersService.getClientDetails(userId);
    }

    if (user.role === 'repartidor') {
      const profileResult = await this.usersService.updateDriverProfile(userId, profileData);
      if (profileResult) updated = true;
      if (updated) return this.usersService.getClientDetails(userId);
    }

    return null;
  }
}