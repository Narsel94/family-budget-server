import { ApiProperty } from '@nestjs/swagger';
import { IsHexColor, IsString, MinLength } from 'class-validator';

export class CreateCategoryDto {
  @ApiProperty({ example: 'Спорт' })
  @IsString()
  @MinLength(1)
  name: string;

  @ApiProperty({ example: '🏋️' })
  @IsString()
  icon: string;

  @ApiProperty({ example: '#FF5722' })
  @IsHexColor()
  color: string;
}
