import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

export interface AuthenticatedRequest {
  headers: { authorization?: string };
  user: { id: number };
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwt: JwtService) {}

  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const token = request.headers.authorization?.match(/^Bearer ([^\s]+)$/i)?.[1];
    if (!token) throw new UnauthorizedException('Bearer token required');

    try {
      const { sub, exp } = await this.jwt.verifyAsync<{ sub: number; exp: number }>(token, { algorithms: ['HS256'] });
      if (!Number.isInteger(sub) || sub < 1 || sub > 2147483647 || !Number.isInteger(exp)) {
        throw new Error('Invalid token claims');
      }
      request.user = { id: sub };
      return true;
    } catch {
      throw new UnauthorizedException('Invalid or expired access token');
    }
  }
}
