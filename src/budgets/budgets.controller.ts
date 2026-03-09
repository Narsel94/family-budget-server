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
import { BudgetsService } from './budgets.service';
import { CreateBudgetDto } from './dto/create-budget.dto';
import { UpdateBudgetDto } from './dto/update-budget.dto';
import { BudgetWithSpentEntity } from './entities/budget.entity';

@ApiTags('budgets')
@ApiBearerAuth('JWT')
@UseGuards(JwtAuthGuard)
@Controller('budgets')
export class BudgetsController {
  constructor(private readonly budgetsService: BudgetsService) {}

  @Get()
  @ApiOperation({ summary: 'Бюджеты за месяц с суммой потраченного' })
  @ApiQuery({ name: 'month', required: true, example: '2026-03' })
  @ApiResponse({ status: 200, type: [BudgetWithSpentEntity] })
  findAll(@CurrentUser() user: User, @Query('month') month: string) {
    return this.budgetsService.findAll(user.id, month);
  }

  @Post()
  @ApiOperation({ summary: 'Создать бюджет для категории на месяц' })
  @ApiResponse({ status: 201, type: BudgetWithSpentEntity })
  @ApiResponse({ status: 409, description: 'Бюджет уже существует' })
  create(@CurrentUser() user: User, @Body() dto: CreateBudgetDto) {
    return this.budgetsService.create(user.id, dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Обновить сумму бюджета' })
  @ApiParam({ name: 'id', type: Number })
  @ApiResponse({ status: 200, type: BudgetWithSpentEntity })
  @ApiResponse({ status: 404, description: 'Бюджет не найден' })
  update(
    @CurrentUser() user: User,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateBudgetDto,
  ) {
    return this.budgetsService.update(user.id, id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Удалить бюджет' })
  @ApiParam({ name: 'id', type: Number })
  @ApiResponse({ status: 204, description: 'Удалено' })
  @ApiResponse({ status: 404, description: 'Бюджет не найден' })
  remove(@CurrentUser() user: User, @Param('id', ParseIntPipe) id: number) {
    return this.budgetsService.remove(user.id, id);
  }
}
