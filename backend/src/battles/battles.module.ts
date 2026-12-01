import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { PrismaModule } from '../prisma/prisma.module';
import { BattlesController } from './battles.controller';
import { BattlesService } from './battles.service';

@Module({ imports: [AuthModule, PrismaModule], controllers: [BattlesController], providers: [BattlesService] })
export class BattlesModule {}
