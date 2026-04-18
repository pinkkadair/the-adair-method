import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const providerEmail = 'provider@adairclinic.com';
  const existingProvider = await prisma.user.findUnique({ where: { email: providerEmail } });
  if (existingProvider) {
    return;
  }

  const hashedPassword = await bcrypt.hash('ProviderPass123!', 12);
  await prisma.user.create({
    data: {
      email: providerEmail,
      passwordHash: hashedPassword,
      fullName: 'Clinic Provider',
      role: 'PROVIDER',
    },
  });
}

main()
  .catch((error) => {
    // eslint-disable-next-line no-console
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
