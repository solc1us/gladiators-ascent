import { Body, Controller, Get, Patch, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard, type AuthenticatedRequest } from '../auth/jwt-auth.guard';
import { SelectGladiatorDto } from './dto/select-gladiator.dto';
import { PlayerService } from './player.service';

@Controller('player')
@UseGuards(JwtAuthGuard)
export class PlayerController {
  constructor(private readonly player: PlayerService) {}

  @Get()
  findOne(@Req() request: AuthenticatedRequest) {
    return this.player.findOne(request.user.id);
  }

  @Get('history')
  history(@Req() request: AuthenticatedRequest) {
    return this.player.history(request.user.id);
  }

  @Patch('active-gladiator')
  selectGladiator(@Req() request: AuthenticatedRequest, @Body() dto: SelectGladiatorDto) {
    return this.player.selectGladiator(request.user.id, dto.gladiatorId);
  }
}
