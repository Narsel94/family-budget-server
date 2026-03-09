import { ApiProperty } from '@nestjs/swagger';
import { CategoryEntity } from '../../categories/entities/category.entity';

export class BudgetEntity {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 15000 })
  amount: number;

  @ApiProperty({ example: '2026-03' })
  month: string;

  @ApiProperty({ example: 3 })
  categoryId: number;

  @ApiProperty({ type: () => CategoryEntity })
  category: CategoryEntity;
}

export class BudgetWithSpentEntity extends BudgetEntity {
  @ApiProperty({ example: 8400, description: 'Потрачено за месяц' })
  spent: number;

  @ApiProperty({ example: 6600, description: 'Остаток' })
  remaining: number;

  @ApiProperty({ example: 56, description: 'Процент использования' })
  usagePercent: number;
}
