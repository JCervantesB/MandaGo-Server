import { Module } from '@nestjs/common';
import { ChatService } from './chat.service';
import { ChatController } from './chat.controller';
import { TrackingModule } from '../tracking/tracking.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [TrackingModule, AuthModule],
  controllers: [ChatController],
  providers: [ChatService],
  exports: [ChatService],
})
export class ChatModule {}