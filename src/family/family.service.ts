import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomBytes } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { CreateFamilyDto } from './dto/create-family.dto';
import { JoinFamilyDto } from './dto/join-family.dto';

const DEFAULT_CATEGORIES = [
  { name: 'Продукты', icon: '🛒', color: '#4CAF50' },
  { name: 'Кафе и рестораны', icon: '🍕', color: '#FF9800' },
  { name: 'Транспорт', icon: '🚗', color: '#2196F3' },
  { name: 'Жильё и ЖКХ', icon: '🏠', color: '#9C27B0' },
  { name: 'Здоровье', icon: '💊', color: '#F44336' },
  { name: 'Развлечения', icon: '🎬', color: '#E91E63' },
  { name: 'Одежда', icon: '👗', color: '#00BCD4' },
  { name: 'Зарплата', icon: '💰', color: '#8BC34A' },
  { name: 'Другое', icon: '📦', color: '#607D8B' },
];

@Injectable()
export class FamilyService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateFamilyDto) {
    const existing = await this.prisma.familyMember.findUnique({
      where: { userId },
    });

    if (existing) {
      throw new BadRequestException('Вы уже состоите в семье');
    }

    const family = await this.prisma.family.create({
      data: {
        name: dto.name,
        inviteCode: this.generateInviteCode(),
        members: {
          create: { userId, role: 'owner' },
        },
        categories: {
          create: DEFAULT_CATEGORIES.map((c) => ({ ...c, isDefault: true })),
        },
      },
      include: { members: { include: { user: true } }, categories: true },
    });

    return family;
  }

  async join(userId: number, dto: JoinFamilyDto) {
    const existing = await this.prisma.familyMember.findUnique({
      where: { userId },
    });

    if (existing) {
      throw new BadRequestException('Вы уже состоите в семье');
    }

    const family = await this.prisma.family.findUnique({
      where: { inviteCode: dto.inviteCode },
    });

    if (!family) {
      throw new NotFoundException('Семья с таким кодом не найдена');
    }

    await this.prisma.familyMember.create({
      data: { userId, familyId: family.id, role: 'member' },
    });

    return this.getMyFamily(userId);
  }

  async getMyFamily(userId: number) {
    const member = await this.prisma.familyMember.findUnique({
      where: { userId },
      include: {
        family: {
          include: {
            members: { include: { user: true } },
          },
        },
      },
    });

    if (!member) {
      throw new NotFoundException('Вы не состоите в семье');
    }

    return member.family;
  }

  async refreshInviteCode(userId: number) {
    const member = await this.prisma.familyMember.findUnique({
      where: { userId },
    });

    if (!member || member.role !== 'owner') {
      throw new BadRequestException('Только владелец может обновить код');
    }

    return this.prisma.family.update({
      where: { id: member.familyId },
      data: { inviteCode: this.generateInviteCode() },
      select: { inviteCode: true },
    });
  }

  private generateInviteCode(): string {
    return randomBytes(4).toString('hex').toUpperCase();
  }
}
