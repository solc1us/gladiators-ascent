import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { PrismaModule } from '../prisma/prisma.module';
import { PlayerController } from './player.controller';
import { PlayerService } from './player.service';

@Module({ imports: [AuthModule, PrismaModule], controllers: [PlayerController], providers: [PlayerService] })
export class PlayerModule {}
