import type { Battle, Prisma } from '../generated/prisma/client';
import { botKillChance, styleNames, victoryGold } from '../game/balance';
import { randomInt } from './combat';

export async function finishBattle(tx: Prisma.TransactionClient, battle: Battle, status: 'VICTORY' | 'DEFEAT') {
  const { userId, playerId, botId } = battle;
  if (status === 'DEFEAT') {
    await tx.gladiator.update({ where: { id: botId, userId, isPlayer: false, status: 'Alive' }, data: { kills: { increment: 1 } } });
    await tx.gladiator.update({ where: { id: playerId, userId }, data: { status: 'Dead' } });
    await tx.playerProfile.updateMany({ where: { userId, activeGladiatorId: playerId }, data: { activeGladiatorId: null } });
    return;
  }

  await tx.gladiator.update({ where: { id: playerId, userId }, data: { kills: { increment: 1 } } });
  await tx.gladiator.update({ where: { id: botId, userId }, data: { status: 'Dead' } });
  await tx.playerProfile.update({ where: { userId }, data: { gold: { increment: victoryGold } } });

  const livingBots = { userId, isPlayer: false, status: 'Alive' };
  const otherBots = await tx.gladiator.findMany({ where: livingBots, select: { id: true }, orderBy: { id: 'asc' } });
  const gains = otherBots.filter(() => Math.random() < botKillChance).map(({ id }) => id);
  if (gains.length) {
    await tx.gladiator.updateMany({ where: { ...livingBots, id: { in: gains } }, data: { kills: { increment: 1 } } });
  }

  const baseName = `Challenger ${battle.id}`;
  let name = baseName;
  for (let suffix = 2; await tx.gladiator.findFirst({ where: { userId, name: { equals: name, mode: 'insensitive' } }, select: { id: true } }); suffix++) {
    name = `${baseName}-${suffix}`;
  }
  const style = styleNames[randomInt(0, styleNames.length - 1)];
  await tx.gladiator.create({ data: { userId, name, style, isPlayer: false } });
}