import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class TelegramAuthDto {
  @ApiProperty({ example: 'query_id=AAH...&user=%7B%22id%22...&hash=abc123' })
  @IsString()
  initData: string;
}
