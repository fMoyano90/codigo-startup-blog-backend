import { Tag } from '../entities/tag.entity';

export const TAG_REPOSITORY = Symbol('TAG_REPOSITORY');

export interface ITagRepository {
  create(tag: Tag): Promise<Tag>;
  findById(id: string): Promise<Tag | null>;
  findBySlug(slug: string): Promise<Tag | null>;
  findAll(): Promise<Tag[]>;
  findByIds(ids: string[]): Promise<Tag[]>;
  update(id: string, updates: Partial<Tag>): Promise<Tag | null>;
  delete(id: string): Promise<boolean>;
}
