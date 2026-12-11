import { Injectable, NotFoundException } from '@nestjs/common';
import { combatStats } from '../game/balance';
import { gameTransaction, requireNoBattle } from '../game/game-transaction';
import { PrismaService } from '../prisma/prisma.service';

const profileFields = { gold: true, activeGladiatorId: true } as const;
const rankOrder = [{ kills: 'desc' }, { id: 'asc' }] as const;

@Injectable()
export class PlayerService {
  constructor(private readonly prisma: PrismaService) {}

  async findOne(userId: number) {
    const profile = await this.prisma.playerProfile.findUnique({
      where: { userId },
      select: {
        ...profileFields,
        activeGladiator: { include: { inventory: { where: { equippedSlot: { not: null } }, include: { item: true } } } },
      },
    });
    if (!profile) throw new NotFoundException('Player profile not found');
    const { activeGladiator, ...fields } = profile;
    if (!activeGladiator || activeGladiator.userId !== userId || !activeGladiator.isPlayer || activeGladiator.status !== 'Alive') {
      return { ...fields, activeGladiatorId: null, activeGladiator: null };
    }
    const { id, name, epithet, age, origin, style, temperament, motivation, backstory, kills, status, inventory } = activeGladiator;
    const items = inventory.map(({ item }) => item);
    return {
      ...fields,
      activeGladiator: {
        id, name, epithet, age, origin, style, temperament, motivation, backstory, kills, status,
        stats: combatStats(style, items), equipment: items,
      },
    };
  }

  selectGladiator(userId: number, gladiatorId: number) {
    return gameTransaction(this.prisma, userId, async (tx) => {
      await requireNoBattle(tx, userId);
      const gladiator = await tx.gladiator.findUnique({ where: { id: gladiatorId, userId, isPlayer: true, status: 'Alive' }, select: { id: true } });
      if (!gladiator) throw new NotFoundException('Living player gladiator not found');
      return tx.playerProfile.update({ where: { userId }, data: { activeGladiatorId: gladiatorId }, select: profileFields });
    });
  }

  async history(userId: number) {
    const [profile, gladiators, battles] = await this.prisma.$transaction([
      this.prisma.playerProfile.findUnique({ where: { userId }, select: { deletedGladiators: true } }),
      this.prisma.gladiator.findMany({
        where: { userId, isPlayer: true }, orderBy: [...rankOrder],
        select: { id: true, name: true, epithet: true, style: true, kills: true, status: true },
      }),
      this.prisma.battle.findMany({
        where: { userId, status: { not: 'ONGOING' } }, orderBy: { id: 'desc' },
        select: { id: true, playerState: true, botState: true, status: true, round: true, goldEarned: true, finishedAt: true },
      }),
    ], { isolationLevel: 'RepeatableRead' });
    if (!profile) throw new NotFoundException('Player profile not found');
    const living = gladiators.filter(({ status }) => status === 'Alive').length;
    const victories = battles.filter(({ status }) => status === 'VICTORY').length;
    const fighterName = (state: unknown) => (state as { name: string }).name;
    return {
      totalCreated: gladiators.length + profile.deletedGladiators,
      living,
      deceased: gladiators.length - living,
      kills: gladiators.reduce((sum, gladiator) => sum + gladiator.kills, 0),
      victories,
      defeats: battles.length - victories,
      bestGladiator: gladiators[0] ?? null,
      gladiators,
      battles: battles.map(({ playerState, botState, ...battle }) => ({
        ...battle, playerName: fighterName(playerState), botName: fighterName(botState),
      })),
    };
  }
}