import { Inject, Injectable } from '@nestjs/common';
import {
  IPostRepository,
  PaginatedResult,
  FilterOptions,
  POST_REPOSITORY,
} from '../repositories/post.repository.interface';
import { Post } from '../entities/post.entity';

@Injectable()
export class GetAllPostsUseCase {
  constructor(
    @Inject(POST_REPOSITORY)
    private readonly postRepository: IPostRepository,
  ) {}

  async execute(options: FilterOptions): Promise<PaginatedResult<Post>> {
    return this.postRepository.findAll(options);
  }
}
