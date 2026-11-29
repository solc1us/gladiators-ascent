import { BadRequestException, ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { compare, hash } from 'bcrypt';
import { Prisma } from '../generated/prisma/client';
import { initialBots } from '../gladiators/initial-bots';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

const publicUser = { id: true, username: true, email: true } as const;

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService, private readonly jwt: JwtService) {}

  async register({ username, email, password }: RegisterDto) {
    if (Buffer.byteLength(password, 'utf8') > 72) {
      throw new BadRequestException('Password must not exceed 72 bytes in UTF-8');
    }
    const passwordHash = await hash(password, 12);
    try {
      // Prisma performs nested writes in one transaction.
      return await this.prisma.user.create({
        data: {
          username,
          email,
          passwordHash,
          profile: { create: {} },
          gladiators: { createMany: { data: initialBots } },
        },
        select: publicUser,
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('Email already registered');
      }
      throw error;
    }
  }

  async login({ email, password }: LoginDto) {
    if (Buffer.byteLength(password, 'utf8') > 72) throw new UnauthorizedException('Invalid credentials');
    const user = await this.prisma.user.findUnique({
      where: { email },
      select: { id: true, passwordHash: true },
    });
    if (!user || !(await compare(password, user.passwordHash))) {
      throw new UnauthorizedException('Invalid credentials');
    }
    return { accessToken: await this.jwt.signAsync({ sub: user.id }) };
  }

  async me(userId: number) {
    const user = await this.prisma.user.findUnique({ where: { id: userId }, select: publicUser });
    if (!user) throw new UnauthorizedException();
    return user;
  }
}
