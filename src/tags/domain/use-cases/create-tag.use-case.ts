import { Inject, Injectable } from '@nestjs/common';
import { Tag } from '../entities/tag.entity';
import {
  ITagRepository,
  TAG_REPOSITORY,
} from '../repositories/tag.repository.interface';
import { randomUUID } from 'crypto';

@Injectable()
export class CreateTagUseCase {
  constructor(
    @Inject(TAG_REPOSITORY)
    private readonly tagRepository: ITagRepository,
  ) {}

  async execute(
    name: string,
    slug: string,
    description?: string,
  ): Promise<Tag> {
    const tag = new Tag(randomUUID(), name, slug, description);
    return this.tagRepository.create(tag);
  }
}
