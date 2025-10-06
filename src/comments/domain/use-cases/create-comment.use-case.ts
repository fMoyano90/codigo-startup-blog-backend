import { Inject, Injectable } from '@nestjs/common';
import { Comment, CommentStatus } from '../entities/comment.entity';
import {
  ICommentRepository,
  COMMENT_REPOSITORY,
} from '../repositories/comment.repository.interface';
import { randomUUID } from 'crypto';

@Injectable()
export class CreateCommentUseCase {
  constructor(
    @Inject(COMMENT_REPOSITORY)
    private readonly commentRepository: ICommentRepository,
  ) {}

  async execute(
    postId: string,
    authorName: string,
    authorEmail: string,
    content: string,
    parentCommentId?: string,
  ): Promise<Comment> {
    const comment = new Comment(
      randomUUID(),
      postId,
      authorName,
      authorEmail,
      content,
      CommentStatus.PENDING, // Todos los comentarios empiezan pendientes
      parentCommentId,
    );

    return this.commentRepository.create(comment);
  }
}
