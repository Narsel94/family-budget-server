import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';

export class CreateFamilyDto {
  @ApiProperty({ example: 'Семья Ивановых' })
  @IsString()
  @MinLength(2)
  name: string;
}
