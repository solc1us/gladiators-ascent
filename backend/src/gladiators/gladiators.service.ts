import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateGladiatorDto } from './dto/create-gladiator.dto';
import { UpdateGladiatorDto } from './dto/update-gladiator.dto';

const omit = { userId: true } as const;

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

  findAll(userId: number) {
    return this.prisma.gladiator.findMany({ where: { userId }, orderBy: { id: 'asc' }, omit });
  }

  async findOne(userId: number, id: number) {
    const gladiator = await this.prisma.gladiator.findUnique({ where: { id, userId }, omit });
    if (!gladiator) throw new NotFoundException('Gladiator not found');
    return gladiator;
  }

  async create(userId: number, { name, style }: CreateGladiatorDto) {
    try {
      return await this.prisma.$transaction(async (tx) => {
        const gladiator = await tx.gladiator.create({
          data: { userId, name: name.trim(), style },
          omit,
        });
        await tx.playerProfile.update({ where: { userId }, data: { activeGladiatorId: gladiator.id } });
        return gladiator;
      });
    } catch (error) {
      this.handleError(error);
    }
  }

  async update(userId: number, id: number, { name, style }: UpdateGladiatorDto) {
    try {
      return await this.prisma.gladiator.update({
        where: { id, userId, isPlayer: true },
        data: { name: name?.trim(), style },
        omit,
      });
    } catch (error) {
      this.handleError(error);
    }
  }

  async remove(userId: number, id: number) {
    try {
      return await this.prisma.gladiator.delete({ where: { id, userId, isPlayer: true }, omit });
    } catch (error) {
      this.handleError(error);
    }
  }
}
