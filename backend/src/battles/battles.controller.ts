import { Body, Controller, Get, Param, ParseIntPipe, Post, Req, UseGuards } from '@nestjs/common';
import { IsIn, IsInt, Max, Min } from 'class-validator';
import { JwtAuthGuard, type AuthenticatedRequest } from '../auth/jwt-auth.guard';
import { BattlesService } from './battles.service';
import { actions, type Action } from './combat';

class BattleActionDto {
  @IsIn(actions)
  action: Action;

  @IsInt()
  @Min(1)
  @Max(2147483647)
  round: number;
}

@Controller('battles')
@UseGuards(JwtAuthGuard)
export class BattlesController {
  constructor(private readonly battles: BattlesService) {}

  @Get('current')
  current(@Req() request: AuthenticatedRequest) {
    return this.battles.current(request.user.id);
  }

  @Post('start')
  start(@Req() request: AuthenticatedRequest) {
    return this.battles.start(request.user.id);
  }

  @Post(':id/action')
  act(@Req() request: AuthenticatedRequest, @Param('id', ParseIntPipe) id: number, @Body() dto: BattleActionDto) {
    return this.battles.act(request.user.id, id, dto.action, dto.round);
  }
}