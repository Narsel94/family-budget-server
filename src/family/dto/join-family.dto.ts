import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class JoinFamilyDto {
  @ApiProperty({ example: 'A1B2C3D4' })
  @IsString()
  inviteCode: string;
}
