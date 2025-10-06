import { Inject, Injectable } from '@nestjs/common';
import {
  ICommentRepository,
  COMMENT_REPOSITORY,
} from '../repositories/comment.repository.interface';

@Injectable()
export class DeleteCommentUseCase {
  constructor(
    @Inject(COMMENT_REPOSITORY)
    private readonly commentRepository: ICommentRepository,
  ) {}

  async execute(id: string): Promise<boolean> {
    return this.commentRepository.delete(id);
  }
}
