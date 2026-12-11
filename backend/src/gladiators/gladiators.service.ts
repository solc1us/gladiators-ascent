import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { starterItems } from '../equipment/catalog';
import { gameTransaction, requireNoBattle } from '../game/game-transaction';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateGladiatorDto } from './dto/create-gladiator.dto';
import { UpdateGladiatorDto } from './dto/update-gladiator.dto';

const omit = { userId: true } as const;

function identityData({ name, style, epithet, age, origin, temperament, motivation, backstory }: UpdateGladiatorDto) {
  return { name, style, epithet, age, origin, temperament, motivation, backstory };
}

@Injectable()
export class GladiatorsService {
  constructor(private readonly prisma: PrismaService) {}

  private handleError(error: unknown): never {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2002') throw new ConflictException('Gladiator name already exists');
      if (error.code === 'P2025') throw new NotFoundException('Gladiator not found');
    }
    throw error;
  }

  async findAll(userId: number) {
    const gladiators = await this.prisma.gladiator.findMany({
      where: { userId }, orderBy: [{ kills: 'desc' }, { id: 'asc' }], omit,
      include: { _count: { select: { playerBattles: { where: { userId } } } } },
    });
    return gladiators.map(({ _count, ...gladiator }) => ({ ...gladiator, hasBattleHistory: _count.playerBattles > 0 }));
  }

  async findOne(userId: number, id: number) {
    const gladiator = await this.prisma.gladiator.findUnique({ where: { id, userId }, omit });
    if (!gladiator) throw new NotFoundException('Gladiator not found');
    return gladiator;
  }

  async create(userId: number, dto: CreateGladiatorDto) {
    try {
      return await gameTransaction(this.prisma, userId, async (tx) => {
        await requireNoBattle(tx, userId);
        const gladiator = await tx.gladiator.create({
          data: {
            ...identityData(dto), userId, name: dto.name, style: dto.style,
            inventory: { createMany: { data: starterItems } },
          },
          omit,
        });
        await tx.playerProfile.update({ where: { userId }, data: { activeGladiatorId: gladiator.id } });
        return gladiator;
      });
    } catch (error) {
      this.handleError(error);
    }
  }

  async update(userId: number, id: number, dto: UpdateGladiatorDto) {
    try {
      return await gameTransaction(this.prisma, userId, async (tx) => {
        await requireNoBattle(tx, userId, id);
        return tx.gladiator.update({
          where: { id, userId, isPlayer: true, status: 'Alive' },
          data: identityData(dto),
          omit,
        });
      });
    } catch (error) {
      this.handleError(error);
    }
  }

  async remove(userId: number, id: number) {
    try {
      return await gameTransaction(this.prisma, userId, async (tx) => {
        const gladiator = await tx.gladiator.findUnique({ where: { id, userId, isPlayer: true }, select: { id: true } });
        if (!gladiator) throw new NotFoundException('Gladiator not found');
        await requireNoBattle(tx, userId, id);
        const history = await tx.battle.findFirst({ where: { userId, OR: [{ playerId: id }, { botId: id }] }, select: { id: true } });
        if (history) throw new ConflictException('Gladiators with battle history cannot be deleted');
        const deleted = await tx.gladiator.delete({ where: { id, userId, isPlayer: true }, omit });
        await tx.playerProfile.update({ where: { userId }, data: { deletedGladiators: { increment: 1 } } });
        return deleted;
      });
    } catch (error) {
      this.handleError(error);
    }
  }
}
