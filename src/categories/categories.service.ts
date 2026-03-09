import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(userId: number) {
    const familyId = await this.getFamilyId(userId);

    return this.prisma.category.findMany({
      where: { familyId },
      orderBy: [{ isDefault: 'desc' }, { name: 'asc' }],
    });
  }

  async create(userId: number, dto: CreateCategoryDto) {
    const familyId = await this.getFamilyId(userId);

    return this.prisma.category.create({
      data: { ...dto, isDefault: false, familyId },
    });
  }

  async update(userId: number, categoryId: number, dto: UpdateCategoryDto) {
    const category = await this.findOneOwned(userId, categoryId);

    if (category.isDefault) {
      throw new ForbiddenException('Нельзя редактировать дефолтную категорию');
    }

    return this.prisma.category.update({
      where: { id: categoryId },
      data: dto,
    });
  }

  async remove(userId: number, categoryId: number) {
    const category = await this.findOneOwned(userId, categoryId);

    if (category.isDefault) {
      throw new ForbiddenException('Нельзя удалить дефолтную категорию');
    }

    await this.prisma.category.delete({ where: { id: categoryId } });
  }

  private async getFamilyId(userId: number): Promise<number> {
    const member = await this.prisma.familyMember.findUnique({
      where: { userId },
    });

    if (!member) {
      throw new NotFoundException('Вы не состоите в семье');
    }

    return member.familyId;
  }

  private async findOneOwned(userId: number, categoryId: number) {
    const familyId = await this.getFamilyId(userId);

    const category = await this.prisma.category.findFirst({
      where: { id: categoryId, familyId },
    });

    if (!category) {
      throw new NotFoundException('Категория не найдена');
    }

    return category;
  }
}
