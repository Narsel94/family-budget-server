import { ApiProperty } from '@nestjs/swagger';
import { FamilyMemberEntity } from './family-member.entity';

export class FamilyEntity {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 'Семья Ивановых' })
  name: string;

  @ApiProperty({ example: 'A1B2C3D4' })
  inviteCode: string;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty({ type: () => [FamilyMemberEntity] })
  members: FamilyMemberEntity[];
}

export class InviteCodeEntity {
  @ApiProperty({ example: 'A1B2C3D4' })
  inviteCode: string;
}
