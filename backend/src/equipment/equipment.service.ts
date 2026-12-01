import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import type { Prisma } from '../generated/prisma/client';
import { gameTransaction, requireNoBattle } from '../game/game-transaction';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class EquipmentService {
  constructor(private readonly prisma: PrismaService) {}

  catalog() {
    return this.prisma.equipmentItem.findMany({ where: { available: true }, orderBy: [{ slot: 'asc' }, { price: 'asc' }, { id: 'asc' }] });
  }

  private async ownedGladiator(tx: Prisma.TransactionClient, userId: number, id: number) {
    const gladiator = await tx.gladiator.findUnique({
      where: { id, userId, isPlayer: true },
      select: { id: true, name: true, status: true },
    });
    if (!gladiator) throw new NotFoundException('Player gladiator not found');
    return gladiator;
  }

  private async requireEditable(tx: Prisma.TransactionClient, userId: number, id: number) {
    const gladiator = await this.ownedGladiator(tx, userId, id);
    if (gladiator.status !== 'Alive') throw new ConflictException('Fallen gladiators cannot change equipment or buy items');
    await requireNoBattle(tx, userId, id);
    return gladiator;
  }

  private items(tx: Prisma.TransactionClient, gladiatorId: number) {
    return tx.inventoryItem.findMany({ where: { gladiatorId }, include: { item: true }, orderBy: { item: { name: 'asc' } } });
  }

  async inventory(userId: number, gladiatorId: number) {
    const gladiator = await this.ownedGladiator(this.prisma, userId, gladiatorId);
    const inventory = await this.items(this.prisma, gladiatorId);
    return { gladiator, inventory };
  }

  buy(userId: number, gladiatorId: number, itemId: string) {
    return gameTransaction(this.prisma, userId, async (tx) => {
      const gladiator = await this.requireEditable(tx, userId, gladiatorId);
      const item = await tx.equipmentItem.findUnique({ where: { id: itemId, available: true } });
      if (!item || item.price <= 0) throw new NotFoundException('Item is not available');
      const key = { gladiatorId, itemId };
      if (await tx.inventoryItem.findUnique({ where: { gladiatorId_itemId: key } })) {
        throw new ConflictException('This gladiator already owns that item');
      }
      const balance = await tx.playerProfile.updateMany({ where: { userId, gold: { gte: item.price } }, data: { gold: { decrement: item.price } } });
      if (!balance.count) throw new BadRequestException('Not enough gold');
      await tx.inventoryItem.create({ data: key });
      const { gold } = await tx.playerProfile.findUniqueOrThrow({ where: { userId }, select: { gold: true } });
      return { gold, gladiator, inventory: await this.items(tx, gladiatorId) };
    });
  }

  equip(userId: number, gladiatorId: number, itemId: string, equipped: boolean) {
    return gameTransaction(this.prisma, userId, async (tx) => {
      const gladiator = await this.requireEditable(tx, userId, gladiatorId);
      const where = { gladiatorId_itemId: { gladiatorId, itemId } };
      const owned = await tx.inventoryItem.findUnique({ where, include: { item: true } });
      if (!owned) throw new NotFoundException('This gladiator does not own that item');
      const slot = owned.item.slot;
      if (equipped) {
        await tx.inventoryItem.updateMany({ where: { gladiatorId, equippedSlot: slot }, data: { equippedSlot: null } });
      }
      await tx.inventoryItem.update({ where, data: { equippedSlot: equipped ? slot : null } });
      return { gladiator, inventory: await this.items(tx, gladiatorId) };
    });
  }
}