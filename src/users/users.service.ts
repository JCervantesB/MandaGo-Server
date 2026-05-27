import { Injectable } from '@nestjs/common';
import { UserQueryService } from './user-query.service';
import { UserCreationService } from './user-creation.service';
import { UserStatusService } from './user-status.service';
import { UserProfileService } from './user-profile.service';
import type { CreateClientByAdminInput, CreateDriverByAdminInput } from './user-creation.service';

@Injectable()
export class UsersService {
  constructor(
    private readonly queryService: UserQueryService,
    private readonly creationService: UserCreationService,
    private readonly statusService: UserStatusService,
    private readonly profileService: UserProfileService,
  ) {}

  async findAll(role?: string) {
    return this.queryService.findAll(role);
  }

  async findById(id: string) {
    return this.queryService.findById(id);
  }

  async findByEmail(email: string) {
    return this.queryService.findByEmail(email);
  }

  async getClientDetails(id: string) {
    return this.queryService.getClientDetails(id);
  }

  async getClientsPendingOnboarding(role?: string) {
    return this.queryService.getClientsPendingOnboarding(role);
  }

  async getClientsActive(role?: string) {
    return this.queryService.getClientsActive(role);
  }

  async getClientsPendingOnboardingPaginated(page: number, limit: number, role?: string) {
    return this.queryService.getClientsPendingOnboardingPaginated(page, limit, role);
  }

  async getClientsActivePaginated(page: number, limit: number, role?: string) {
    return this.queryService.getClientsActivePaginated(page, limit, role);
  }

  async getClientsDisabledPaginated(page: number, limit: number, role?: string) {
    return this.queryService.getClientsDisabledPaginated(page, limit, role);
  }

  async updateStatus(id: string, status: 'activo' | 'deshabilitado') {
    return this.statusService.updateStatus(id, status);
  }

  async rejectUser(id: string, reason: string) {
    return this.statusService.rejectUser(id, reason);
  }

  async updateUserPhone(userId: string, phone: string) {
    return this.statusService.updateUserPhone(userId, phone);
  }

  async updateUserName(userId: string, name: string) {
    return this.statusService.updateUserName(userId, name);
  }

  async updateCustomerProfile(userId: string, data: {
    street?: string;
    streetNumber?: string;
    postalCode?: string;
    colony?: string;
    city?: string;
    state?: string;
    rfc?: string;
    businessName?: string;
  }) {
    return this.profileService.updateCustomerProfile(userId, data);
  }

  async updateDriverProfile(userId: string, data: {
    street?: string;
    streetNumber?: string;
    postalCode?: string;
    colony?: string;
    city?: string;
    state?: string;
    vehicleType?: string;
  }) {
    return this.profileService.updateDriverProfile(userId, data);
  }

  async createClientByAdmin(input: CreateClientByAdminInput) {
    return this.creationService.createClientByAdmin(input);
  }

  async createDriverByAdmin(input: CreateDriverByAdminInput) {
    return this.creationService.createDriverByAdmin(input);
  }
}