import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { UTApi, UTFile } from 'uploadthing/server';

export type DocumentType =
  | 'rfc'
  | 'empresa_respaldo'
  | 'ine'
  | 'licencia'
  | 'seguro'
  | 'vehiculo_foto'
  | 'antecedentes'
  | 'driver_license'
  | 'vehicle_insurance'
  | 'vehicle_photo';

export interface UploadDocumentInput {
  userId: string;
  type: DocumentType;
  base64: string;
  mimeType?: string;
  fileName?: string;
}

export interface UploadDocumentResult {
  url: string;
  fileName: string;
  sizeBytes: number;
}

@Injectable()
export class DocumentUploadService {
  private utapi: UTApi | null = null;

  constructor(private readonly configService: ConfigService) {}

  private getUtApi(): UTApi {
    if (this.utapi) return this.utapi;
    const token = this.configService.get<string>('UPLOADTHING_TOKEN');
    this.utapi = new UTApi({ token, logLevel: 'Error' });
    return this.utapi;
  }

  private stripDataUriPrefix(input: string): string {
    const commaIndex = input.indexOf(',');
    if (input.startsWith('data:') && commaIndex >= 0) {
      return input.slice(commaIndex + 1);
    }
    return input;
  }

  private mimeToExtension(mimeType?: string): string {
    if (!mimeType) return 'bin';
    const normalized = mimeType.toLowerCase();
    if (normalized === 'image/jpeg' || normalized === 'image/jpg') return 'jpg';
    if (normalized === 'image/png') return 'png';
    if (normalized === 'image/webp') return 'webp';
    if (normalized === 'application/pdf') return 'pdf';
    return 'bin';
  }

  private assertMaxSizeOrThrow(sizeBytes: number, maxBytes: number): void {
    if (sizeBytes > maxBytes) {
      throw new BadRequestException(
        `El archivo excede el tamaño máximo permitido (${maxBytes} bytes)`,
      );
    }
  }

  async uploadDocument(input: UploadDocumentInput): Promise<UploadDocumentResult> {
    const utapi = this.getUtApi();
    const rawBase64 = this.stripDataUriPrefix(input.base64);
    const buffer = Buffer.from(rawBase64, 'base64');
    this.assertMaxSizeOrThrow(buffer.byteLength, 5 * 1024 * 1024);

    const ext = this.mimeToExtension(input.mimeType);
    const fileName = input.fileName ?? `${input.type}.${ext}`;

    const file = new UTFile([buffer], fileName, {
      type: input.mimeType,
      customId: `${input.userId}:${input.type}`,
    });

    const [response] = await utapi.uploadFiles([file]);
    if (!response || response.error || !response.data?.url) {
      throw new BadRequestException(
        'No se pudo subir el documento a UploadThing',
      );
    }

    return {
      url: response.data.url,
      fileName,
      sizeBytes: buffer.byteLength,
    };
  }
}