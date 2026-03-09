import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsDateString,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  MaxLength,
} from 'class-validator';

export enum TransactionType {
  INCOME = 'income',
  EXPENSE = 'expense',
}

export class CreateTransactionDto {
  @ApiProperty({ example: 1500.5 })
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  @Transform(({ value }) => Number(value))
  amount: number;

  @ApiProperty({ enum: TransactionType, example: TransactionType.EXPENSE })
  @IsEnum(TransactionType)
  type: TransactionType;

  @ApiProperty({ example: 3 })
  @IsInt()
  categoryId: number;

  @ApiPropertyOptional({ example: '2026-03-09T18:00:00.000Z' })
  @IsOptional()
  @IsDateString()
  date?: string;

  @ApiPropertyOptional({ example: 'Поход в Пятёрочку' })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  comment?: string;

  @ApiPropertyOptional({
    example: false,
    description: 'Скрыть транзакцию от других членов семьи',
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  isPrivate?: boolean;
}
