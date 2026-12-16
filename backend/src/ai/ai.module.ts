import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { AiController } from './ai.controller';
import { AiService } from './ai.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({ imports: [AuthModule, PrismaModule], controllers: [AiController], providers: [AiService] })
export class AiModule {}
