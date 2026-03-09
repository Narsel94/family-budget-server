import { Body, Controller, Get, Post, Put, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import type { User } from '@prisma/client';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CreateFamilyDto } from './dto/create-family.dto';
import { JoinFamilyDto } from './dto/join-family.dto';
import { FamilyEntity, InviteCodeEntity } from './entities/family.entity';
import { FamilyService } from './family.service';

@ApiTags('family')
@ApiBearerAuth('JWT')
@UseGuards(JwtAuthGuard)
@Controller('families')
export class FamilyController {
  constructor(private readonly familyService: FamilyService) {}

  @Post()
  @ApiOperation({ summary: 'Создать семью' })
  @ApiResponse({ status: 201, type: FamilyEntity })
  @ApiResponse({ status: 400, description: 'Вы уже состоите в семье' })
  create(@CurrentUser() user: User, @Body() dto: CreateFamilyDto) {
    return this.familyService.create(user.id, dto);
  }

  @Post('join')
  @ApiOperation({ summary: 'Вступить по invite-коду' })
  @ApiResponse({ status: 201, type: FamilyEntity })
  @ApiResponse({ status: 400, description: 'Вы уже состоите в семье' })
  @ApiResponse({ status: 404, description: 'Семья не найдена' })
  join(@CurrentUser() user: User, @Body() dto: JoinFamilyDto) {
    return this.familyService.join(user.id, dto);
  }

  @Get('me')
  @ApiOperation({ summary: 'Моя семья и участники' })
  @ApiResponse({ status: 200, type: FamilyEntity })
  @ApiResponse({ status: 404, description: 'Вы не состоите в семье' })
  getMyFamily(@CurrentUser() user: User) {
    return this.familyService.getMyFamily(user.id);
  }

  @Put('invite-code')
  @ApiOperation({ summary: 'Обновить invite-код (только owner)' })
  @ApiResponse({ status: 200, type: InviteCodeEntity })
  @ApiResponse({
    status: 400,
    description: 'Только владелец может обновить код',
  })
  refreshInviteCode(@CurrentUser() user: User) {
    return this.familyService.refreshInviteCode(user.id);
  }
}
