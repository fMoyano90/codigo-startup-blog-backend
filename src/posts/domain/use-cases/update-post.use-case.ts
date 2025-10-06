import { Inject, Injectable } from '@nestjs/common';
import { Post } from '../entities/post.entity';
import {
  IPostRepository,
  POST_REPOSITORY,
} from '../repositories/post.repository.interface';

@Injectable()
export class UpdatePostUseCase {
  constructor(
    @Inject(POST_REPOSITORY)
    private readonly postRepository: IPostRepository,
  ) {}

  async execute(id: string, updates: Partial<Post>): Promise<Post | null> {
    return this.postRepository.update(id, {
      ...updates,
      updatedAt: new Date(),
    });
  }
}
