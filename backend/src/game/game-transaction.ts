import { ConflictException, NotFoundException } from '@nestjs/common';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';

export function gameTransaction<T>(prisma: PrismaService, userId: number, run: (tx: Prisma.TransactionClient) => Promise<T>) {
  return prisma.$transaction(async (tx) => {
    // Take the profile row lock before reading or changing any account gameplay state.
    const profile = await tx.playerProfile.updateMany({ where: { userId }, data: { gold: { increment: 0 } } });
    if (!profile.count) throw new NotFoundException('Player profile not found');
    return run(tx);
  }, { isolationLevel: 'ReadCommitted' });
}

export async function requireNoBattle(tx: Prisma.TransactionClient, userId: number, gladiatorId?: number) {
  const battle = await tx.battle.findFirst({
    where: {
      userId,
      status: 'ONGOING',
      ...(gladiatorId === undefined ? {} : { OR: [{ playerId: gladiatorId }, { botId: gladiatorId }] }),
    },
    select: { id: true },
  });
  if (battle) throw new ConflictException('Finish the ongoing battle first');
}