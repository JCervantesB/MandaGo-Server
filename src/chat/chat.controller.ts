import { Controller, Get, Post, Body, Param, Req, UseGuards } from '@nestjs/common';
import { Request } from 'express';
import { ChatService } from './chat.service';

type RequestWithAuth = Request & { user?: { id: string } };

@Controller('chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Get('channels')
  async getChannels(@Req() req: RequestWithAuth) {
    const userId = req.user?.id;
    if (!userId) return [];
    return this.chatService.getChannelsForUser(userId);
  }

  @Post('channels/:channelId/messages')
  async sendMessage(
    @Param('channelId') channelId: string,
    @Body() body: { content?: string; imageBase64?: string; imageMimeType?: string },
    @Req() req: RequestWithAuth,
  ) {
    const userId = req.user?.id;
    if (!userId) return { error: 'Unauthorized' };
    return this.chatService.sendMessage(Number(channelId), userId, body.content, body.imageBase64, body.imageMimeType);
  }

  @Get('channels/:channelId/messages')
  async getMessages(@Param('channelId') channelId: string, @Req() req: RequestWithAuth) {
    const userId = req.user?.id;
    if (!userId) return [];
    return this.chatService.getMessages(Number(channelId), userId);
  }

  @Post('orders/:orderId/channel')
  async getOrCreateChannel(@Param('orderId') orderId: string, @Req() req: RequestWithAuth) {
    const userId = req.user?.id;
    if (!userId) return { error: 'Unauthorized' };
    return this.chatService.getOrCreateChannel(Number(orderId), userId);
  }

  @Get('channels/:channelId')
  async getChannel(@Param('channelId') channelId: string, @Req() req: RequestWithAuth) {
    const userId = req.user?.id;
    if (!userId) return { error: 'Unauthorized' };
    return this.chatService.getChannelWithNames(Number(channelId), userId);
  }

  @Get('admin/channels')
  async getAllChannelsForAdmin(@Req() req: RequestWithAuth) {
    return this.chatService.getAllChannelsForAdmin();
  }

  @Get('admin/channels/:channelId')
  async getAdminChannel(@Param('channelId') channelId: string) {
    return this.chatService.getChannelWithNamesAdmin(Number(channelId));
  }

  @Get('admin/channels/:channelId/messages')
  async getAdminMessages(@Param('channelId') channelId: string) {
    return this.chatService.getMessagesAdmin(Number(channelId));
  }
}