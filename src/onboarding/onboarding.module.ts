import { Module } from '@nestjs/common';
import { OnboardingController } from './onboarding.controller';
import { OnboardingService } from './onboarding.service';
import { GeoapifyService } from './geoapify.service';
import { OnboardingUserStatusService } from './onboarding-user-status.service';
import { OnboardingSetupService } from './onboarding-setup.service';
import { OnboardingProfileService } from './onboarding-profile.service';
import { DocumentUploadService } from '../common/document-upload.service';
import { EmailModule } from '../email/email.module';

@Module({
  imports: [EmailModule],
  controllers: [OnboardingController],
  providers: [
    OnboardingService,
    GeoapifyService,
    OnboardingUserStatusService,
    OnboardingSetupService,
    OnboardingProfileService,
    DocumentUploadService,
  ],
  exports: [OnboardingService],
})
export class OnboardingModule {}