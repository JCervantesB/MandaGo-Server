import { Module } from '@nestjs/common';
import { UsersController } from './users.controller';
import { UserProfileController } from './user-profile.controller';
import { UsersService } from './users.service';
import { UserQueryService } from './user-query.service';
import { UserCreationService } from './user-creation.service';
import { UserStatusService } from './user-status.service';
import { UserProfileService } from './user-profile.service';
import { UserNotificationService } from './user-notification.service';
import { EmailModule } from '../email/email.module';
import { AuthModule } from '../auth/auth.module';
import { DocumentUploadService } from '../common/document-upload.service';

@Module({
  imports: [EmailModule, AuthModule],
  controllers: [UsersController, UserProfileController],
  providers: [
    UsersService,
    UserQueryService,
    UserCreationService,
    UserStatusService,
    UserProfileService,
    UserNotificationService,
    DocumentUploadService,
  ],
  exports: [UsersService],
})
export class UsersModule {}