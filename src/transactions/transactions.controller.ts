import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import type { User } from '@prisma/client';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { TransactionQueryDto } from './dto/transaction-query.dto';
import { UpdateTransactionDto } from './dto/update-transaction.dto';
import {
  TransactionEntity,
  TransactionSummaryEntity,
} from './entities/transaction.entity';
import { TransactionsService } from './transactions.service';

@ApiTags('transactions')
@ApiBearerAuth('JWT')
@UseGuards(JwtAuthGuard)
@Controller('transactions')
export class TransactionsController {
  constructor(private readonly transactionsService: TransactionsService) {}

  @Get()
  @ApiOperation({ summary: 'Список транзакций с фильтрами и пагинацией' })
  @ApiResponse({
    status: 200,
    schema: {
      properties: {
        items: {
          type: 'array',
          items: { $ref: '#/components/schemas/TransactionEntity' },
        },
        total: { type: 'number', example: 42 },
      },
    },
  })
  findAll(@CurrentUser() user: User, @Query() query: TransactionQueryDto) {
    return this.transactionsService.findAll(user.id, query);
  }

  @Get('summary')
  @ApiOperation({
    summary: 'Сводка за месяц: доходы, расходы, баланс, разбивка по категориям',
  })
  @ApiQuery({ name: 'month', required: false, example: '2026-03' })
  @ApiResponse({ status: 200, type: TransactionSummaryEntity })
  getSummary(@CurrentUser() user: User, @Query('month') month?: string) {
    return this.transactionsService.getSummary(user.id, month);
  }

  @Post()
  @ApiOperation({ summary: 'Добавить транзакцию' })
  @ApiResponse({ status: 201, type: TransactionEntity })
  create(@CurrentUser() user: User, @Body() dto: CreateTransactionDto) {
    return this.transactionsService.create(user.id, dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Обновить транзакцию' })
  @ApiParam({ name: 'id', type: Number })
  @ApiResponse({ status: 200, type: TransactionEntity })
  @ApiResponse({ status: 403, description: 'Нет доступа' })
  @ApiResponse({ status: 404, description: 'Транзакция не найдена' })
  update(
    @CurrentUser() user: User,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateTransactionDto,
  ) {
    return this.transactionsService.update(user.id, id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Удалить транзакцию' })
  @ApiParam({ name: 'id', type: Number })
  @ApiResponse({ status: 204, description: 'Удалено' })
  @ApiResponse({ status: 403, description: 'Нет доступа' })
  @ApiResponse({ status: 404, description: 'Транзакция не найдена' })
  remove(@CurrentUser() user: User, @Param('id', ParseIntPipe) id: number) {
    return this.transactionsService.remove(user.id, id);
  }
}
