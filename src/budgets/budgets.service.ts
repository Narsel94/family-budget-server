import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBudgetDto } from './dto/create-budget.dto';
import { UpdateBudgetDto } from './dto/update-budget.dto';

@Injectable()
export class BudgetsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(userId: number, month: string) {
    const familyId = await this.getFamilyId(userId);

    const [year, mon] = month.split('-').map(Number);
    const dateFrom = new Date(year, mon - 1, 1);
    const dateTo = new Date(year, mon, 1);

    const budgets = await this.prisma.budget.findMany({
      where: { familyId, month },
      include: { category: true },
    });

    const spent = await this.prisma.transaction.groupBy({
      by: ['categoryId'],
      where: {
        familyId,
        type: 'expense',
        OR: [{ isPrivate: false }, { userId }],
        date: { gte: dateFrom, lt: dateTo },
        categoryId: { in: budgets.map((b) => b.categoryId) },
      },
      _sum: { amount: true },
    });

    const spentMap = new Map(
      spent.map((s) => [s.categoryId, Number(s._sum?.amount ?? 0)]),
    );

    return budgets.map((budget) => {
      const spentAmount = spentMap.get(budget.categoryId) ?? 0;
      const budgetAmount = Number(budget.amount);
      return {
        ...budget,
        amount: budgetAmount,
        spent: spentAmount,
        remaining: budgetAmount - spentAmount,
        usagePercent: Math.round((spentAmount / budgetAmount) * 100),
      };
    });
  }

  async create(userId: number, dto: CreateBudgetDto) {
    const familyId = await this.getFamilyId(userId);

    const existing = await this.prisma.budget.findUnique({
      where: {
        categoryId_month: { categoryId: dto.categoryId, month: dto.month },
      },
    });

    if (existing) {
      throw new ConflictException(
        'Бюджет для этой категории на этот месяц уже существует',
      );
    }

    return this.prisma.budget.create({
      data: {
        amount: dto.amount,
        month: dto.month,
        categoryId: dto.categoryId,
        familyId,
      },
      include: { category: true },
    });
  }

  async update(userId: number, budgetId: number, dto: UpdateBudgetDto) {
    await this.findOneOwned(userId, budgetId);

    return this.prisma.budget.update({
      where: { id: budgetId },
      data: { amount: dto.amount },
      include: { category: true },
    });
  }

  async remove(userId: number, budgetId: number) {
    await this.findOneOwned(userId, budgetId);
    await this.prisma.budget.delete({ where: { id: budgetId } });
  }

  private async getFamilyId(userId: number): Promise<number> {
    const member = await this.prisma.familyMember.findUnique({
      where: { userId },
    });

    if (!member) throw new NotFoundException('Вы не состоите в семье');

    return member.familyId;
  }

  private async findOneOwned(userId: number, budgetId: number) {
    const familyId = await this.getFamilyId(userId);

    const budget = await this.prisma.budget.findFirst({
      where: { id: budgetId, familyId },
    });

    if (!budget) throw new NotFoundException('Бюджет не найден');

    return budget;
  }
}
