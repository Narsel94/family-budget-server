import { ApiProperty } from '@nestjs/swagger';
import { UserEntity } from './user.entity';

export class FamilyMemberEntity {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 'owner', enum: ['owner', 'member'] })
  role: string;

  @ApiProperty({ example: 1 })
  userId: number;

  @ApiProperty({ type: () => UserEntity })
  user: UserEntity;
}
