import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { combatStats, victoryGold } from '../game/balance';
import { gameTransaction } from '../game/game-transaction';
import { PrismaService } from '../prisma/prisma.service';
import { canRecover, randomInt, resolveRound, startFighter, type Action, type Fighter } from './combat';
import { finishBattle } from './progression';

const battleView = { userId: true } as const;
const withEquipment = { inventory: { where: { equippedSlot: { not: null } }, include: { item: true } } } as const;

@Injectable()
export class BattlesService {
  constructor(private readonly prisma: PrismaService) {}

  current(userId: number) {
    // The most recent result remains available after refresh until a new battle starts.
    return this.prisma.battle.findFirst({ where: { userId }, orderBy: { id: 'desc' }, omit: battleView });
  }

  start(userId: number) {
    return gameTransaction(this.prisma, userId, async (tx) => {
      const ongoing = await tx.battle.findFirst({ where: { userId, status: 'ONGOING' }, omit: battleView });
      if (ongoing) return ongoing;

      const { activeGladiatorId } = await tx.playerProfile.findUniqueOrThrow({ where: { userId } });
      const player = activeGladiatorId && await tx.gladiator.findUnique({
        where: { id: activeGladiatorId, userId, isPlayer: true, status: 'Alive' },
        include: withEquipment,
      });
      if (!player) throw new ConflictException('Select a living player gladiator first');

      const bots = await tx.gladiator.findMany({ where: { userId, isPlayer: false, status: 'Alive' }, include: withEquipment });
      if (!bots.length) throw new ConflictException('No living opponent is available');
      const bot = bots[randomInt(0, bots.length - 1)];
      const snapshot = (fighter: typeof bot) => startFighter(fighter.name, combatStats(fighter.style, fighter.inventory.map(({ item }) => item)));
      return tx.battle.create({
        data: {
          userId, playerId: player.id, botId: bot.id,
          playerState: snapshot(player), botState: snapshot(bot),
          log: [`${player.name} faces ${bot.name}.`],
        },
        omit: battleView,
      });
    });
  }

  act(userId: number, id: number, action: Action, expectedRound: number) {
    return gameTransaction(this.prisma, userId, async (tx) => {
      const battle = await tx.battle.findUnique({ where: { id, userId } });
      if (!battle) throw new NotFoundException('Battle not found');
      if (battle.status !== 'ONGOING') throw new ConflictException('This battle has finished');
      if (battle.round !== expectedRound) throw new ConflictException('This turn has already been played');

      // Snapshots are created and updated only by this service.
      const player = battle.playerState as unknown as Fighter;
      const bot = battle.botState as unknown as Fighter;
      if (action === 'Recover' && !canRecover(player)) throw new BadRequestException('Recover requires missing HP and a remaining use');
      const { status, events } = resolveRound(player, bot, action);
      const finished = status !== 'ONGOING';
      const updated = await tx.battle.update({
        where: { id, userId },
        data: {
          playerState: player, botState: bot, status,
          round: finished ? battle.round : battle.round + 1,
          log: { push: [...events] },
          finishedAt: finished ? new Date() : null,
          goldEarned: status === 'VICTORY' ? victoryGold : 0,
        },
        omit: battleView,
      });
      if (finished) await finishBattle(tx, battle, status);
      return updated;
    });
  }
}