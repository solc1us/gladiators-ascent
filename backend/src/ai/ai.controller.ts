import { Body, Controller, HttpCode, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard, type AuthenticatedRequest } from '../auth/jwt-auth.guard';
import { AiService } from './ai.service';
import { GenerateGladiatorDto } from './dto/generate-gladiator.dto';

@Controller('ai')
@UseGuards(JwtAuthGuard)
export class AiController {
  constructor(private readonly ai: AiService) {}

  @Post('generate-gladiator')
  @HttpCode(200)
  generate(@Req() { user }: AuthenticatedRequest, @Body() { description }: GenerateGladiatorDto) {
    return this.ai.generate(user.id, description);
  }
}
