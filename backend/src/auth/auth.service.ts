import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    private readonly config: ConfigService,
    private readonly jwt: JwtService,
  ) {}

  login(email: string, password: string): { access_token: string } {
    const adminEmail = this.config.get<string>('ADMIN_EMAIL', 'admin@gearup.local');
    const adminPassword = this.config.get<string>('ADMIN_PASSWORD', 'admin123');
    if (email !== adminEmail || password !== adminPassword) {
      throw new UnauthorizedException('Invalid credentials');
    }
    const payload = { sub: 'admin', role: 'admin' as const };
    return {
      access_token: this.jwt.sign(payload),
    };
  }
}
