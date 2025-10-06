import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { ITagRepository } from '../../domain/repositories/tag.repository.interface';
import { Tag } from '../../domain/entities/tag.entity';
import { TagEntity } from './tag.entity';

@Injectable()
export class TypeOrmTagRepository implements ITagRepository {
  constructor(
    @InjectRepository(TagEntity)
    private readonly tagRepository: Repository<TagEntity>,
  ) {}

  async create(tag: Tag): Promise<Tag> {
    const tagEntity = this.tagRepository.create({
      id: tag.id,
      name: tag.name,
      slug: tag.slug,
      description: tag.description,
      createdAt: tag.createdAt,
      updatedAt: tag.updatedAt,
    });

    const savedEntity = await this.tagRepository.save(tagEntity);
    return this.toDomain(savedEntity);
  }

  async findById(id: string): Promise<Tag | null> {
    const tagEntity = await this.tagRepository.findOne({
      where: { id },
    });

    return tagEntity ? this.toDomain(tagEntity) : null;
  }

  async findBySlug(slug: string): Promise<Tag | null> {
    const tagEntity = await this.tagRepository.findOne({
      where: { slug },
    });

    return tagEntity ? this.toDomain(tagEntity) : null;
  }

  async findAll(): Promise<Tag[]> {
    const tagEntities = await this.tagRepository.find({
      order: { name: 'ASC' },
    });

    return tagEntities.map((entity) => this.toDomain(entity));
  }

  async findByIds(ids: string[]): Promise<Tag[]> {
    if (ids.length === 0) return [];

    const tagEntities = await this.tagRepository.find({
      where: { id: In(ids) },
    });

    return tagEntities.map((entity) => this.toDomain(entity));
  }

  async update(id: string, updates: Partial<Tag>): Promise<Tag | null> {
    await this.tagRepository.update(id, {
      ...updates,
      updatedAt: new Date(),
    });

    return this.findById(id);
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.tagRepository.delete(id);
    return (result.affected ?? 0) > 0;
  }

  private toDomain(entity: TagEntity): Tag {
    return new Tag(
      entity.id,
      entity.name,
      entity.slug,
      entity.description,
      entity.createdAt,
      entity.updatedAt,
    );
  }
}
