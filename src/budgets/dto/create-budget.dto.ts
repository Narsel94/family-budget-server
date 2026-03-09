import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsInt, IsNumber, IsPositive, Matches } from 'class-validator';

export class CreateBudgetDto {
  @ApiProperty({ example: 3 })
  @IsInt()
  categoryId: number;

  @ApiProperty({ example: 15000 })
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  @Transform(({ value }) => Number(value))
  amount: number;

  @ApiProperty({ example: '2026-03', description: 'Месяц в формате YYYY-MM' })
  @Matches(/^\d{4}-\d{2}$/)
  month: string;
}
