import { Inject, Injectable } from '@nestjs/common';
import { Post } from '../entities/post.entity';
import {
  IPostRepository,
  POST_REPOSITORY,
} from '../repositories/post.repository.interface';
import { randomUUID } from 'crypto';

@Injectable()
export class CreatePostUseCase {
  constructor(
    @Inject(POST_REPOSITORY)
    private readonly postRepository: IPostRepository,
  ) {}

  async execute(
    title: string,
    slug: string,
    content: string,
    excerpt: string,
    authorId: string,
    bannerImageUrl?: string,
    thumbnailImageUrl?: string,
    categoryId?: string,
  ): Promise<Post> {
    const post = new Post(
      randomUUID(),
      title,
      slug,
      content,
      excerpt,
      authorId,
      false, // isPublished defaults to false
      bannerImageUrl,
      thumbnailImageUrl,
      categoryId,
    );

    return this.postRepository.create(post);
  }
}
