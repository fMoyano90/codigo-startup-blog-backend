import { Post } from '../entities/post.entity';

export interface PaginationOptions {
  page: number;
  limit: number;
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface FilterOptions extends PaginationOptions {
  categoryId?: string;
  authorId?: string;
  startDate?: Date;
  endDate?: Date;
  isPublished?: boolean;
}

export interface SearchOptions extends PaginationOptions {
  query?: string;
  categoryId?: string;
  tagIds?: string[];
  onlyPublished?: boolean;
}

export interface IPostRepository {
  create(post: Post): Promise<Post>;
  findById(id: string): Promise<Post | null>;
  findBySlug(slug: string): Promise<Post | null>;
  findAll(options: FilterOptions): Promise<PaginatedResult<Post>>;
  findByAuthorId(
    authorId: string,
    options: PaginationOptions,
  ): Promise<PaginatedResult<Post>>;
  search(options: SearchOptions): Promise<PaginatedResult<Post>>;
  update(id: string, post: Partial<Post>): Promise<Post | null>;
  delete(id: string): Promise<boolean>;
}

export const POST_REPOSITORY = Symbol('IPostRepository');
