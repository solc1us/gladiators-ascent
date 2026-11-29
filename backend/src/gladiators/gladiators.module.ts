import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { PrismaModule } from '../prisma/prisma.module';
import { GladiatorsController } from './gladiators.controller';
import { GladiatorsService } from './gladiators.service';

@Module({ imports: [AuthModule, PrismaModule], controllers: [GladiatorsController], providers: [GladiatorsService] })
export class GladiatorsModule {}
