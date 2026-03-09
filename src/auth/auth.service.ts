import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { createHmac } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { TelegramAuthDto } from './dto/telegram-auth.dto';
import { JwtPayload } from './jwt.strategy';

interface TelegramUser {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async telegramAuth(dto: TelegramAuthDto) {
    const telegramUser = this.verifyInitData(dto.initData);

    const user = await this.prisma.user.upsert({
      where: { telegramId: BigInt(telegramUser.id) },
      update: { name: this.buildName(telegramUser) },
      create: {
        telegramId: BigInt(telegramUser.id),
        name: this.buildName(telegramUser),
      },
    });

    const payload: JwtPayload = {
      sub: user.id,
      telegramId: user.telegramId.toString(),
    };

    return { accessToken: this.jwtService.sign(payload) };
  }

  private verifyInitData(initData: string): TelegramUser {
    const params = new URLSearchParams(initData);
    const hash = params.get('hash');

    if (!hash) throw new UnauthorizedException('Missing hash');

    params.delete('hash');

    const dataCheckString = [...params.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, v]) => `${k}=${v}`)
      .join('\n');

    const secretKey = createHmac('sha256', 'WebAppData')
      .update(process.env.BOT_TOKEN ?? '')
      .digest();

    const expectedHash = createHmac('sha256', secretKey)
      .update(dataCheckString)
      .digest('hex');

    if (expectedHash !== hash) {
      throw new UnauthorizedException('Invalid initData');
    }

    const userParam = params.get('user');
    if (!userParam) throw new UnauthorizedException('Missing user');

    return JSON.parse(userParam) as TelegramUser;
  }

  private buildName(user: TelegramUser): string {
    return [user.first_name, user.last_name].filter(Boolean).join(' ');
  }
}
