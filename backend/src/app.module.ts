import { Module } from '@nestjs/common';
import { AiModule } from './ai/ai.module';
import { AuthModule } from './auth/auth.module';
import { BattlesModule } from './battles/battles.module';
import { EquipmentModule } from './equipment/equipment.module';
import { GladiatorsModule } from './gladiators/gladiators.module';
import { PlayerModule } from './player/player.module';

@Module({ imports: [AiModule, AuthModule, BattlesModule, EquipmentModule, GladiatorsModule, PlayerModule] })
export class AppModule {}
