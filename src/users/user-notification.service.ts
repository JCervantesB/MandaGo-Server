import { Injectable } from '@nestjs/common';
import { EmailService } from '../email/email.service';

@Injectable()
export class UserNotificationService {
  constructor(private readonly emailService: EmailService) {}

  async sendAccountApproved(userId: string, userName: string, userEmail: string) {
    await this.emailService.sendAccountApprovedEmail(
      userName ?? 'Usuario',
      userEmail,
    );
  }

  async sendAccountRejected(userId: string, userName: string, userEmail: string, reason: string) {
    await this.emailService.sendAccountRejectedEmail(
      userName ?? 'Usuario',
      userEmail,
      reason,
    );
  }
}