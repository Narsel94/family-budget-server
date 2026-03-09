import { ApiProperty } from '@nestjs/swagger';

export class UserEntity {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: '123456789' })
  telegramId: string;

  @ApiProperty({ example: 'Иван Иванов' })
  name: string;

  @ApiProperty()
  createdAt: Date;
}
