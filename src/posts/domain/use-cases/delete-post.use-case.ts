import { Inject, Injectable } from '@nestjs/common';
import {
  IPostRepository,
  POST_REPOSITORY,
} from '../repositories/post.repository.interface';

@Injectable()
export class DeletePostUseCase {
  constructor(
    @Inject(POST_REPOSITORY)
    private readonly postRepository: IPostRepository,
  ) {}

  async execute(id: string): Promise<boolean> {
    return this.postRepository.delete(id);
  }
}
