import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { GladiatorsModule } from './gladiators/gladiators.module';
import { PlayerModule } from './player/player.module';

@Module({ imports: [AuthModule, GladiatorsModule, PlayerModule] })
export class AppModule {}
