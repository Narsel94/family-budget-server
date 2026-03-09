import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { TransactionQueryDto } from './dto/transaction-query.dto';
import { UpdateTransactionDto } from './dto/update-transaction.dto';

@Injectable()
export class TransactionsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(userId: number, query: TransactionQueryDto) {
    const familyId = await this.getFamilyId(userId);
    const where = this.buildWhere(familyId, query, userId);

    const [items, total] = await Promise.all([
      this.prisma.transaction.findMany({
        where,
        include: { category: true, user: true },
        orderBy: { date: 'desc' },
        take: query.limit ?? 50,
        skip: query.offset ?? 0,
      }),
      this.prisma.transaction.count({ where }),
    ]);

    return { items, total };
  }

  async getSummary(userId: number, month?: string) {
    const familyId = await this.getFamilyId(userId);
    const where = this.buildWhere(familyId, { month }, userId);

    const transactions = await this.prisma.transaction.findMany({
      where,
      include: { category: true },
    });

    let totalIncome = 0;
    let totalExpense = 0;
    const categoryMap = new Map<
      number,
      { name: string; icon: string; color: string; total: number }
    >();

    for (const t of transactions) {
      const amount = Number(t.amount);
      if (t.type === 'income') {
        totalIncome += amount;
      } else {
        totalExpense += amount;
        const existing = categoryMap.get(t.categoryId);
        if (existing) {
          existing.total += amount;
        } else {
          categoryMap.set(t.categoryId, {
            name: t.category.name,
            icon: t.category.icon,
            color: t.category.color,
            total: amount,
          });
        }
      }
    }

    const breakdown = [...categoryMap.entries()]
      .map(([categoryId, data]) => ({
        categoryId,
        categoryName: data.name,
        categoryIcon: data.icon,
        categoryColor: data.color,
        total: data.total,
      }))
      .sort((a, b) => b.total - a.total);

    return {
      totalIncome,
      totalExpense,
      balance: totalIncome - totalExpense,
      breakdown,
    };
  }

  async create(userId: number, dto: CreateTransactionDto) {
    const familyId = await this.getFamilyId(userId);

    return this.prisma.transaction.create({
      data: {
        amount: dto.amount,
        type: dto.type,
        comment: dto.comment,
        date: dto.date ? new Date(dto.date) : new Date(),
        isPrivate: dto.isPrivate ?? false,
        categoryId: dto.categoryId,
        userId,
        familyId,
      },
      include: { category: true, user: true },
    });
  }

  async update(
    userId: number,
    transactionId: number,
    dto: UpdateTransactionDto,
  ) {
    await this.findOneOwned(userId, transactionId);

    return this.prisma.transaction.update({
      where: { id: transactionId },
      data: {
        ...(dto.amount !== undefined && { amount: dto.amount }),
        ...(dto.type !== undefined && { type: dto.type }),
        ...(dto.comment !== undefined && { comment: dto.comment }),
        ...(dto.date !== undefined && { date: new Date(dto.date) }),
        ...(dto.categoryId !== undefined && { categoryId: dto.categoryId }),
      },
      include: { category: true, user: true },
    });
  }

  async remove(userId: number, transactionId: number) {
    await this.findOneOwned(userId, transactionId);
    await this.prisma.transaction.delete({ where: { id: transactionId } });
  }

  private async getFamilyId(userId: number): Promise<number> {
    const member = await this.prisma.familyMember.findUnique({
      where: { userId },
    });

    if (!member) throw new NotFoundException('Вы не состоите в семье');

    return member.familyId;
  }

  private async findOneOwned(userId: number, transactionId: number) {
    const transaction = await this.prisma.transaction.findUnique({
      where: { id: transactionId },
    });

    if (!transaction) throw new NotFoundException('Транзакция не найдена');
    if (transaction.userId !== userId)
      throw new ForbiddenException('Нет доступа');

    return transaction;
  }

  private buildWhere(
    familyId: number,
    query: {
      month?: string;
      categoryId?: number;
      memberId?: number;
      type?: string;
    },
    currentUserId: number,
  ): Prisma.TransactionWhereInput {
    const where: Prisma.TransactionWhereInput = {
      familyId,
      OR: [{ isPrivate: false }, { userId: currentUserId }],
    };

    if (query.month) {
      const [year, month] = query.month.split('-').map(Number);
      where.date = {
        gte: new Date(year, month - 1, 1),
        lt: new Date(year, month, 1),
      };
    }

    if (query.categoryId) where.categoryId = query.categoryId;
    if (query.memberId) where.userId = query.memberId;
    if (query.type) where.type = query.type;

    return where;
  }
}
