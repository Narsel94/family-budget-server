import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { CategoryEntity } from '../../categories/entities/category.entity';
import { UserEntity } from '../../family/entities/user.entity';

export class TransactionEntity {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 1500.5 })
  amount: number;

  @ApiProperty({ enum: ['income', 'expense'], example: 'expense' })
  type: string;

  @ApiPropertyOptional({ example: 'Поход в Шериф' })
  comment: string | null;

  @ApiProperty({ example: '2026-03-09T18:00:00.000Z' })
  date: Date;

  @ApiProperty({ example: false, description: 'Скрыта от других членов семьи' })
  isPrivate: boolean;

  @ApiProperty({ example: 3 })
  categoryId: number;

  @ApiProperty({ type: () => CategoryEntity })
  category: CategoryEntity;

  @ApiProperty({ example: 1 })
  userId: number;

  @ApiProperty({ type: () => UserEntity })
  user: UserEntity;
}

export class CategorySummaryItem {
  @ApiProperty({ example: 3 })
  categoryId: number;

  @ApiProperty({ example: 'Продукты' })
  categoryName: string;

  @ApiProperty({ example: '🛒' })
  categoryIcon: string;

  @ApiProperty({ example: '#4CAF50' })
  categoryColor: string;

  @ApiProperty({ example: 4500 })
  total: number;
}

export class TransactionSummaryEntity {
  @ApiProperty({ example: 50000 })
  totalIncome: number;

  @ApiProperty({ example: 32000 })
  totalExpense: number;

  @ApiProperty({ example: 18000 })
  balance: number;

  @ApiProperty({ type: () => [CategorySummaryItem] })
  breakdown: CategorySummaryItem[];
}
