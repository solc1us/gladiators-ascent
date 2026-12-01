import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { BattlesModule } from './battles/battles.module';
import { EquipmentModule } from './equipment/equipment.module';
import { GladiatorsModule } from './gladiators/gladiators.module';
import { PlayerModule } from './player/player.module';

@Module({ imports: [AuthModule, BattlesModule, EquipmentModule, GladiatorsModule, PlayerModule] })
export class AppModule {}
