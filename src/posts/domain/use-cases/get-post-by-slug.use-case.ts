import { Inject, Injectable } from '@nestjs/common';
import { Post } from '../entities/post.entity';
import {
  IPostRepository,
  POST_REPOSITORY,
} from '../repositories/post.repository.interface';

@Injectable()
export class GetPostBySlugUseCase {
  constructor(
    @Inject(POST_REPOSITORY)
    private readonly postRepository: IPostRepository,
  ) {}

  async execute(slug: string): Promise<Post | null> {
    return this.postRepository.findBySlug(slug);
  }
}
