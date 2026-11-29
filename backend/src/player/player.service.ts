import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';

const profileFields = { gold: true, activeGladiatorId: true } as const;

@Injectable()
export class PlayerService {
  constructor(private readonly prisma: PrismaService) {}

  async findOne(userId: number) {
    const profile = await this.prisma.playerProfile.findUnique({ where: { userId }, select: profileFields });
    if (!profile) throw new NotFoundException('Player profile not found');
    return profile;
  }

  async selectGladiator(userId: number, gladiatorId: number) {
    try {
      return await this.prisma.playerProfile.update({
        where: { userId, user: { gladiators: { some: { id: gladiatorId, isPlayer: true, status: 'Alive' } } } },
        data: { activeGladiatorId: gladiatorId },
        select: profileFields,
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && ['P2003', 'P2025'].includes(error.code)) {
        throw new NotFoundException('Living player gladiator not found');
      }
      throw error;
    }
  }
}
