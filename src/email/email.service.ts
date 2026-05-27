import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

export interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
}

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private transporter: nodemailer.Transporter;

  constructor(private readonly configService: ConfigService) {
    const host = this.configService.get<string>('EMAIL_HOST');
    const port = this.configService.get<number>('EMAIL_PORT');
    const user = this.configService.get<string>('EMAIL_AUTH_USER');
    const pass = this.configService.get<string>('EMAIL_AUTH_PASSWORD');

    this.transporter = nodemailer.createTransport({
      host,
      port,
      secure: false,
      auth: {
        user,
        pass,
      },
    });

    this.logger.log(`Servicio de correo electrónico inicializado con host: ${host}:${port}`);
  }

  // Envía un correo electrónico utilizando Nodemailer
  async sendEmail(options: SendEmailOptions): Promise<void> {
    try {
      await this.transporter.sendMail({
        from: '"MandaGo" <noreply@mandago.com>',
        to: options.to,
        subject: options.subject,
        html: options.html,
      });
      this.logger.log(`Correo electrónico enviado a: ${options.to}`);
    } catch (error) {
      this.logger.error(`Error al intentar enviar correo electrónico a: ${options.to}`, error);
      throw error;
    }
  }

  // Envía un correo electrónico de bienvenida a un usuario recién registrado
  async sendWelcomeEmail(name: string, email: string): Promise<void> {
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #2563eb; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { background-color: #f9fafb; padding: 20px; border-radius: 0 0 8px 8px; }
            .footer { text-align: center; padding: 10px; font-size: 12px; color: #666; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>¡Bienvenido a MandaGo!</h1>
            </div>
            <div class="content">
              <p>Hola <strong>${name}</strong>,</p>
              <p>Tu cuenta ha sido creada exitosamente.</p>
              <p>Tu cuenta está actualmente en <strong>verificación</strong>. Nuestro equipo revisará tu información pronto.</p>
              <p>Te notificaremos por email cuando tu cuenta haya sido validada.</p>
              <p>Si tienes alguna pregunta, no dudes en contactarnos.</p>
            </div>
            <div class="footer">
              <p>&copy; 2026 MandaGo. Todos los derechos reservados.</p>
            </div>
          </div>
        </body>
      </html>
    `;

    await this.sendEmail({
      to: email,
      subject: '¡Bienvenido a MandaGo!',
      html,
    });
  }

  // Envía un correo electrónico de aprobación de cuenta a un usuario
  async sendAccountApprovedEmail(name: string, email: string): Promise<void> {
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #10b981; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { background-color: #f9fafb; padding: 20px; border-radius: 0 0 8px 8px; }
            .footer { text-align: center; padding: 10px; font-size: 12px; color: #666; }
            .cta { display: inline-block; background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin-top: 16px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>¡Tu cuenta ha sido aprobada!</h1>
            </div>
            <div class="content">
              <p>Hola <strong>${name}</strong>,</p>
              <p>Tu cuenta en MandaGo ha sido <strong>validada</strong> y ahora está activa.</p>
              <p>Ya puedes acceder a la aplicación y comenzar a usar todos nuestros servicios.</p>
              <a href="https://mandago.app" class="cta">Ir a MandaGo</a>
            </div>
            <div class="footer">
              <p>&copy; 2026 MandaGo. Todos los derechos reservados.</p>
            </div>
          </div>
        </body>
      </html>
    `;

    await this.sendEmail({
      to: email,
      subject: 'Tu cuenta MandaGo ha sido aprobada',
      html,
    });
  }

  // Envía un correo electrónico de rechazo de cuenta a un usuario
  async sendAccountRejectedEmail(name: string, email: string, reason: string): Promise<void> {
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #dc2626; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { background-color: #f9fafb; padding: 20px; border-radius: 0 0 8px 8px; }
            .footer { text-align: center; padding: 10px; font-size: 12px; color: #666; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Tu cuenta no fue aprobada</h1>
            </div>
            <div class="content">
              <p>Hola <strong>${name}</strong>,</p>
              <p>Lamentamos informarte que tu cuenta en MandaGo no fue aprobada en esta ocasión.</p>
              <p><strong>Motivo:</strong> ${reason}</p>
              <p>Si tienes alguna consulta o crees que esto es un error, por favor contacta a nuestro equipo de soporte.</p>
            </div>
            <div class="footer">
              <p>&copy; 2026 MandaGo. Todos los derechos reservados.</p>
            </div>
          </div>
        </body>
      </html>
    `;

    await this.sendEmail({
      to: email,
      subject: 'Tu cuenta MandaGo no fue aprobada',
      html,
    });
  }
}