import { v2 as cloudinary } from 'cloudinary';
import { ConfigService } from '@nestjs/config';

let cloudinaryConfigured = false;

export function configureCloudinary(configService: ConfigService): void {
  if (cloudinaryConfigured) return;

  cloudinary.config({
    cloud_name: configService.get<string>('CLOUDINARY_CLOUD_NAME'),
    api_key: configService.get<string>('CLOUDINARY_API_KEY'),
    api_secret: configService.get<string>('CLOUDINARY_API_SECRET'),
    secure: true,
  });

  cloudinaryConfigured = true;
}

function ensureCloudinaryConfigured(): void {
  if (cloudinaryConfigured) return;
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
  cloudinaryConfigured = true;
}

/**
 * Normaliza una imagen base64 a Data URI para subirla a Cloudinary.
 *
 * @param base64Data - cadena base64 pura o Data URI
 * @param mimeType - tipo MIME opcional (por defecto image/jpeg)
 * @returns Data URI listo para `cloudinary.uploader.upload`.
 */
export function convertToDataUri(
  base64Data: string,
  mimeType: string = 'image/jpeg',
): string {
  if (base64Data.startsWith('data:')) return base64Data;
  return `data:${mimeType};base64,${base64Data}`;
}

/**
 * Sube una imagen base64 a Cloudinary y retorna la URL segura.
 *
 * @param base64Data - datos en base64
 * @param mimeType - tipo MIME de la imagen
 * @param folder - carpeta destino en Cloudinary
 * @returns URL segura de la imagen subida
 */
export async function uploadImageToCloudinary(
  base64Data: string,
  mimeType: string = 'image/jpeg',
  folder: string = 'mandago',
): Promise<string> {
  ensureCloudinaryConfigured();
  const dataUri = convertToDataUri(base64Data, mimeType);

  const result = await cloudinary.uploader.upload(dataUri, {
    folder,
    resource_type: 'image',
  });

  return result.secure_url;
}