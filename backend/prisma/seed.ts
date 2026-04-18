import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const DEMO_USERS = [
  {
    email: 'provider@adairclinic.com',
    password: 'ProviderPass123!',
    fullName: 'Clinic Provider',
    role: 'PROVIDER' as const,
  },
  {
    email: 'patient@adairclinic.com',
    password: 'PatientPass123!',
    fullName: 'Demo Patient',
    role: 'PATIENT' as const,
  },
];

async function main() {
  for (const u of DEMO_USERS) {
    const hashedPassword = await bcrypt.hash(u.password, 12);
    await prisma.user.upsert({
      where: { email: u.email },
      create: {
        email: u.email,
        passwordHash: hashedPassword,
        fullName: u.fullName,
        role: u.role,
      },
      update: {
        passwordHash: hashedPassword,
        fullName: u.fullName,
        role: u.role,
      },
    });
  }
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
