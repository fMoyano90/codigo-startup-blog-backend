import { Inject, Injectable } from '@nestjs/common';
import {
  IPostRepository,
  PaginatedResult,
  SearchOptions,
  POST_REPOSITORY,
} from '../repositories/post.repository.interface';
import { Post } from '../entities/post.entity';

@Injectable()
export class SearchPostsUseCase {
  constructor(
    @Inject(POST_REPOSITORY)
    private readonly postRepository: IPostRepository,
  ) {}

  async execute(options: SearchOptions): Promise<PaginatedResult<Post>> {
    return this.postRepository.search(options);
  }
}
