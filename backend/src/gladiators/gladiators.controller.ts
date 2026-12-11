import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard, type AuthenticatedRequest } from '../auth/jwt-auth.guard';
import { CreateGladiatorDto } from './dto/create-gladiator.dto';
import { UpdateGladiatorDto } from './dto/update-gladiator.dto';
import { styles } from '../game/balance';
import { identityAge, identityTextLimits, temperaments } from './character-identity';
import { GladiatorsService } from './gladiators.service';

@Controller('gladiators')
@UseGuards(JwtAuthGuard)
export class GladiatorsController {
  constructor(private readonly service: GladiatorsService) {}

  @Get()
  findAll(@Req() request: AuthenticatedRequest) {
    return this.service.findAll(request.user.id);
  }

  @Get('character-options')
  characterOptions() {
    return { styles, temperaments, textLimits: identityTextLimits, ageRange: identityAge };
  }

  @Get(':id')
  findOne(@Req() request: AuthenticatedRequest, @Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(request.user.id, id);
  }

  @Post()
  create(@Req() request: AuthenticatedRequest, @Body() dto: CreateGladiatorDto) {
    return this.service.create(request.user.id, dto);
  }

  @Patch(':id')
  update(@Req() request: AuthenticatedRequest, @Param('id', ParseIntPipe) id: number, @Body() dto: UpdateGladiatorDto) {
    return this.service.update(request.user.id, id, dto);
  }

  @Delete(':id')
  remove(@Req() request: AuthenticatedRequest, @Param('id', ParseIntPipe) id: number) {
    return this.service.remove(request.user.id, id);
  }
}
