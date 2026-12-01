import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { IsBoolean, IsString, Length } from 'class-validator';
import { JwtAuthGuard, type AuthenticatedRequest } from '../auth/jwt-auth.guard';
import { EquipmentService } from './equipment.service';

class BuyItemDto {
  @IsString()
  @Length(1, 80)
  itemId: string;
}

class EquipItemDto extends BuyItemDto {
  @IsBoolean()
  equipped: boolean;
}

@Controller('equipment')
@UseGuards(JwtAuthGuard)
export class EquipmentController {
  constructor(private readonly equipment: EquipmentService) {}

  @Get('catalog')
  catalog() {
    return this.equipment.catalog();
  }

  @Get(':gladiatorId')
  inventory(@Req() request: AuthenticatedRequest, @Param('gladiatorId', ParseIntPipe) id: number) {
    return this.equipment.inventory(request.user.id, id);
  }

  @Post(':gladiatorId/purchase')
  buy(@Req() request: AuthenticatedRequest, @Param('gladiatorId', ParseIntPipe) id: number, @Body() dto: BuyItemDto) {
    return this.equipment.buy(request.user.id, id, dto.itemId);
  }

  @Patch(':gladiatorId')
  equip(@Req() request: AuthenticatedRequest, @Param('gladiatorId', ParseIntPipe) id: number, @Body() dto: EquipItemDto) {
    return this.equipment.equip(request.user.id, id, dto.itemId, dto.equipped);
  }
}