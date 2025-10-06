import { Inject, Injectable } from '@nestjs/common';
import { Comment, CommentStatus } from '../entities/comment.entity';
import {
  ICommentRepository,
  COMMENT_REPOSITORY,
} from '../repositories/comment.repository.interface';

@Injectable()
export class ModerateCommentUseCase {
  constructor(
    @Inject(COMMENT_REPOSITORY)
    private readonly commentRepository: ICommentRepository,
  ) {}

  async execute(id: string, status: CommentStatus): Promise<Comment | null> {
    return this.commentRepository.updateStatus(id, status);
  }
}
