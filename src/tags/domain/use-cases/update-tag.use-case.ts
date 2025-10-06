import { Inject, Injectable } from '@nestjs/common';
import { Tag } from '../entities/tag.entity';
import {
  ITagRepository,
  TAG_REPOSITORY,
} from '../repositories/tag.repository.interface';

@Injectable()
export class UpdateTagUseCase {
  constructor(
    @Inject(TAG_REPOSITORY)
    private readonly tagRepository: ITagRepository,
  ) {}

  async execute(id: string, updates: Partial<Tag>): Promise<Tag | null> {
    return this.tagRepository.update(id, {
      ...updates,
      updatedAt: new Date(),
    });
  }
}
