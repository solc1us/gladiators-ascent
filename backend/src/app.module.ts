import { Module } from '@nestjs/common';
import { AiModule } from './ai/ai.module';
import { AuthModule } from './auth/auth.module';
import { BattlesModule } from './battles/battles.module';
import { EquipmentModule } from './equipment/equipment.module';
import { GladiatorsModule } from './gladiators/gladiators.module';
import { PlayerModule } from './player/player.module';
import { HealthController } from './health.controller';
import { PrismaModule } from './prisma/prisma.module';

@Module({
  imports: [PrismaModule, AiModule, AuthModule, BattlesModule, EquipmentModule, GladiatorsModule, PlayerModule],
  controllers: [HealthController],
})
export class AppModule {}
