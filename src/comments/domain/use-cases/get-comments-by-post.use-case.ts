import { Inject, Injectable } from '@nestjs/common';
import { Comment } from '../entities/comment.entity';
import {
  ICommentRepository,
  COMMENT_REPOSITORY,
} from '../repositories/comment.repository.interface';

@Injectable()
export class GetCommentsByPostUseCase {
  constructor(
    @Inject(COMMENT_REPOSITORY)
    private readonly commentRepository: ICommentRepository,
  ) {}

  async execute(postId: string): Promise<Comment[]> {
    return this.commentRepository.findByPostId(postId);
  }
}
