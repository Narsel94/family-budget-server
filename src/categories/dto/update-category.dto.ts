import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsHexColor, IsOptional, IsString } from 'class-validator';
import { CreateCategoryDto } from './create-category.dto';

export class UpdateCategoryDto extends PartialType(CreateCategoryDto) {
  @ApiPropertyOptional({ example: 'Фитнес' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ example: '💪' })
  @IsOptional()
  @IsString()
  icon?: string;

  @ApiPropertyOptional({ example: '#E64A19' })
  @IsOptional()
  @IsHexColor()
  color?: string;
}
