import { IsEnum, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { CommentStatus } from '../domain/entities/comment.entity';

export class ModerateCommentDto {
  @ApiProperty({
    description: 'Estado de moderación del comentario',
    enum: CommentStatus,
    example: CommentStatus.APPROVED,
  })
  @IsEnum(CommentStatus)
  @IsNotEmpty()
  status: CommentStatus;
}
