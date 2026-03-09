import { ApiProperty } from '@nestjs/swagger';

export class CategoryEntity {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 'Продукты' })
  name: string;

  @ApiProperty({ example: '🛒' })
  icon: string;

  @ApiProperty({ example: '#4CAF50' })
  color: string;

  @ApiProperty({ example: true })
  isDefault: boolean;

  @ApiProperty({ example: 1 })
  familyId: number;
}
