import { Inject, Injectable } from '@nestjs/common';
import { Tag } from '../entities/tag.entity';
import {
  ITagRepository,
  TAG_REPOSITORY,
} from '../repositories/tag.repository.interface';

@Injectable()
export class GetTagByIdUseCase {
  constructor(
    @Inject(TAG_REPOSITORY)
    private readonly tagRepository: ITagRepository,
  ) {}

  async execute(id: string): Promise<Tag | null> {
    return this.tagRepository.findById(id);
  }
}
