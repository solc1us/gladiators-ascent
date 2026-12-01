import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client';
import { equipmentCatalog } from '../src/equipment/catalog';
import { initialBots } from '../src/gladiators/initial-bots';

async function main() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error('DATABASE_URL must be set in backend/.env');
  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
  try {
    const items = await prisma.equipmentItem.createMany({ data: equipmentCatalog, skipDuplicates: true });
    console.log(`Added ${items.count} missing equipment items.`);
    const users = await prisma.user.findMany({ select: { id: true } });
    let inserted = 0;
    for (const { id: userId } of users) {
      const result = await prisma.gladiator.createMany({
        data: initialBots.map((bot) => ({ ...bot, userId })),
        skipDuplicates: true,
      });
      inserted += result.count;
    }
    console.log(`Added ${inserted} missing bots across ${users.length} accounts.`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch(() => {
  console.error('Seed failed. Check database availability, DATABASE_URL, and applied migrations.');
  process.exitCode = 1;
});
