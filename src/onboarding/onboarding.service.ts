import { Injectable } from '@nestjs/common';
import { GeoapifyService } from './geoapify.service';
import { OnboardingUserStatusService } from './onboarding-user-status.service';
import { OnboardingSetupService } from './onboarding-setup.service';
import { OnboardingProfileService } from './onboarding-profile.service';

@Injectable()
export class OnboardingService {
  constructor(
    private readonly geoapifyService: GeoapifyService,
    private readonly userStatusService: OnboardingUserStatusService,
    private readonly setupService: OnboardingSetupService,
    private readonly profileService: OnboardingProfileService,
  ) {}

  async getStatus(userId: string) {
    return this.userStatusService.getStatus(userId);
  }

  async lookupPostalCode(postalCode: string) {
    return this.geoapifyService.lookupPostalCode(postalCode);
  }

  async setup(userId: string, input: { role: 'cliente' | 'repartidor'; phone: string; name: string }) {
    return this.setupService.setup(userId, input);
  }

  async completeClientOnboarding(userId: string, input: {
    street: string;
    streetNumber?: string;
    postalCode: string;
    colony: string;
    city: string;
    state: string;
    rfc: string;
    businessName: string;
  }) {
    return this.profileService.completeClientOnboarding(userId, input);
  }

  async completeDriverOnboarding(userId: string, input: {
    street: string;
    streetNumber?: string;
    postalCode: string;
    colony: string;
    city: string;
    state: string;
    vehicleType: string;
    ine: { base64: string; mimeType: string; fileName?: string };
    driverLicense: { base64: string; mimeType: string; fileName?: string };
    vehiclePhoto: { base64: string; mimeType: string; fileName?: string };
  }) {
    return this.profileService.completeDriverOnboarding(userId, input);
  }
}