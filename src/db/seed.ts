import { db } from './connection';
import { user, serviceFees } from './schema';
import { eq } from 'drizzle-orm';
import { auth } from '../auth/better-auth.instance';

/**
 * Archivo: seed (DB)
 *
 * Propósito:
 * - Preparar datos iniciales para desarrollo/entornos de prueba.
 *
 * Responsabilidad dentro de la arquitectura:
 * - Crea un usuario administrador si no existe.
 * - Usa la API de Better Auth para generar el registro de credenciales de forma compatible
 *   (hash de password, estructura de account, etc.).
 *
 * Nota didáctica:
 * - Evitamos insertar manualmente hashes en `account.password` porque Better Auth puede cambiar
 *   el formato/algoritmo de hashing. Usar `auth.api.signUpEmail` reduce acoplamiento.
 *
 * Seguridad:
 * - Estas credenciales son solo para desarrollo y material educativo.
 * - En producción: usar un flujo de bootstrap seguro (por ejemplo, variables de entorno o invitación).
 *
 * Ejecución:
 * - `npm run db:seed`
 */
async function main() {
  console.log('🌱 Iniciando seeding...');

  const adminEmail = 'admin@mandago.com';
  const adminPassword = 'admin123';

  const [existingAdmin] = await db
    .select()
    .from(user)
    .where(eq(user.email, adminEmail));

  if (!existingAdmin) {
    console.log('👤 Creando usuario admin mediante Better Auth API...');

    try {
      const result = await auth.api.signUpEmail({
        body: {
          email: adminEmail,
          password: adminPassword,
          name: 'Administrador',
        },
      });

      if (result) {
        await db
          .update(user)
          .set({
            role: 'admin',
            status: 'activo',
          })
          .where(eq(user.email, adminEmail));

        console.log('✅ Usuario admin creado.');
      }
    } catch (error) {
      console.error('❌ Error al crear admin:', error);
      process.exit(1);
    }
  } else {
    console.log('⚠️ El usuario admin ya existe. Saltando creación...');
  }

  console.log('💰 Insertando costos de servicios...');
  const feesData = [
    { priority: 'normal', credits: 5, operationFee: 5, label: 'Normal' },
    { priority: 'express', credits: 10, operationFee: 10, label: 'Express' },
    { priority: 'urgente', credits: 15, operationFee: 15, label: 'Urgente' },
  ];

  for (const fee of feesData) {
    await db.insert(serviceFees).values(fee).onConflictDoUpdate({
      target: serviceFees.priority,
      set: { credits: fee.credits },
    });
  }
  console.log('✅ Costos de servicios insertados.');
  console.log('✅ Seeding completado con éxito.');
}

main()
  .catch((e) => {
    console.error('❌ Error durante el seeding:');
    console.error(e);
    process.exit(1);
  })
  .finally(() => {
    process.exit(0);
  });
