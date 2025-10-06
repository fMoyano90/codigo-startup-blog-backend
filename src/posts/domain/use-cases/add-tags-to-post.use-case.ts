import { Inject, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PostEntity } from '../../infrastructure/persistence/post.entity';
import { TagEntity } from '../../../tags/infrastructure/persistence/tag.entity';
import {
  ITagRepository,
  TAG_REPOSITORY,
} from '../../../tags/domain/repositories/tag.repository.interface';

@Injectable()
export class AddTagsToPostUseCase {
  constructor(
    @InjectRepository(PostEntity)
    private readonly postRepository: Repository<PostEntity>,
    @Inject(TAG_REPOSITORY)
    private readonly tagRepository: ITagRepository,
  ) {}

  async execute(postId: string, tagIds: string[]): Promise<void> {
    if (!tagIds || tagIds.length === 0) return;

    // Encontrar el post con sus tags actuales
    const post = await this.postRepository.findOne({
      where: { id: postId },
      relations: ['tags'],
    });

    if (!post) {
      throw new Error('Post not found');
    }

    // Obtener las entidades de los tags
    const tags = await this.tagRepository.findByIds(tagIds);

    if (tags.length !== tagIds.length) {
      throw new Error('One or more tags not found');
    }

    // Convertir domain tags a entities para TypeORM
    const tagEntities: TagEntity[] = tags.map((tag) => {
      const entity = new TagEntity();
      entity.id = tag.id;
      entity.name = tag.name;
      entity.slug = tag.slug;
      entity.description = tag.description;
      entity.createdAt = tag.createdAt;
      entity.updatedAt = tag.updatedAt;
      return entity;
    });

    // Actualizar la relación many-to-many
    post.tags = tagEntities;
    await this.postRepository.save(post);
  }
}
