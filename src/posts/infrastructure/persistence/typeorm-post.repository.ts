import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PostEntity } from './post.entity';
import {
  IPostRepository,
  PaginatedResult,
  PaginationOptions,
  SearchOptions,
  FilterOptions,
} from '../../domain/repositories/post.repository.interface';
import { Post } from '../../domain/entities/post.entity';

@Injectable()
export class TypeOrmPostRepository implements IPostRepository {
  constructor(
    @InjectRepository(PostEntity)
    private readonly postRepository: Repository<PostEntity>,
  ) {}

  async create(post: Post): Promise<Post> {
    const postEntity = this.postRepository.create({
      id: post.id,
      title: post.title,
      slug: post.slug,
      content: post.content,
      excerpt: post.excerpt,
      authorId: post.authorId,
      categoryId: post.categoryId,
      isPublished: post.isPublished,
      bannerImageUrl: post.bannerImageUrl,
      thumbnailImageUrl: post.thumbnailImageUrl,
      publishedAt: post.publishedAt,
      createdAt: post.createdAt,
      updatedAt: post.updatedAt,
    });

    const saved = await this.postRepository.save(postEntity);
    return this.toDomain(saved);
  }

  async findById(id: string): Promise<Post | null> {
    const post = await this.postRepository.findOne({ where: { id } });
    return post ? this.toDomain(post) : null;
  }

  async findBySlug(slug: string): Promise<Post | null> {
    const post = await this.postRepository.findOne({ where: { slug } });
    return post ? this.toDomain(post) : null;
  }

  async findAll(options: FilterOptions): Promise<PaginatedResult<Post>> {
    const {
      page,
      limit,
      categoryId,
      authorId,
      startDate,
      endDate,
      isPublished,
    } = options;
    const skip = (page - 1) * limit;

    // Create query builder for complex filtering
    const queryBuilder = this.postRepository.createQueryBuilder('post');

    // Apply category filter
    if (categoryId) {
      queryBuilder.andWhere('post.categoryId = :categoryId', { categoryId });
    }

    // Apply author filter
    if (authorId) {
      queryBuilder.andWhere('post.authorId = :authorId', { authorId });
    }

    // Apply date range filter (on publishedAt for published posts, createdAt for all)
    if (startDate) {
      queryBuilder.andWhere('post.createdAt >= :startDate', { startDate });
    }

    if (endDate) {
      queryBuilder.andWhere('post.createdAt <= :endDate', { endDate });
    }

    // Apply publication status filter
    if (isPublished !== undefined) {
      queryBuilder.andWhere('post.isPublished = :isPublished', {
        isPublished,
      });
    }

    // Order by creation date (newest first)
    queryBuilder.orderBy('post.createdAt', 'DESC');

    // Apply pagination
    queryBuilder.skip(skip).take(limit);

    // Execute query
    const [posts, total] = await queryBuilder.getManyAndCount();

    return {
      data: posts.map((post) => this.toDomain(post)),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findByAuthorId(
    authorId: string,
    options: PaginationOptions,
  ): Promise<PaginatedResult<Post>> {
    const { page, limit } = options;
    const skip = (page - 1) * limit;

    const [posts, total] = await this.postRepository.findAndCount({
      where: { authorId },
      skip,
      take: limit,
      order: { createdAt: 'DESC' },
    });

    return {
      data: posts.map((post) => this.toDomain(post)),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async search(options: SearchOptions): Promise<PaginatedResult<Post>> {
    const {
      query,
      categoryId,
      tagIds,
      onlyPublished = true,
      page = 1,
      limit = 10,
    } = options;

    const skip = (page - 1) * limit;

    // Create query builder
    const queryBuilder = this.postRepository.createQueryBuilder('post');

    // Join relations for filtering
    if (tagIds && tagIds.length > 0) {
      queryBuilder.leftJoinAndSelect('post.tags', 'tag');
    }

    // Apply full-text search if query provided
    if (query && query.trim()) {
      // PostgreSQL full-text search using to_tsvector and ts_rank
      queryBuilder.andWhere(
        `to_tsvector('spanish', post.title || ' ' || post.content || ' ' || post.excerpt) @@ plainto_tsquery('spanish', :query)`,
        { query: query.trim() },
      );

      // Add relevance ranking
      queryBuilder.addSelect(
        `ts_rank(to_tsvector('spanish', post.title || ' ' || post.content || ' ' || post.excerpt), plainto_tsquery('spanish', :query))`,
        'relevance',
      );

      // Order by relevance
      queryBuilder.orderBy('relevance', 'DESC');
    } else {
      // Default order by creation date if no search query
      queryBuilder.orderBy('post.createdAt', 'DESC');
    }

    // Filter by category
    if (categoryId) {
      queryBuilder.andWhere('post.categoryId = :categoryId', { categoryId });
    }

    // Filter by tags
    if (tagIds && tagIds.length > 0) {
      queryBuilder.andWhere('tag.id IN (:...tagIds)', { tagIds });
    }

    // Filter by publication status
    if (onlyPublished) {
      queryBuilder.andWhere('post.isPublished = :isPublished', {
        isPublished: true,
      });
    }

    // Apply pagination
    queryBuilder.skip(skip).take(limit);

    // Execute query
    const [posts, total] = await queryBuilder.getManyAndCount();

    return {
      data: posts.map((post) => this.toDomain(post)),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async update(id: string, updates: Partial<Post>): Promise<Post | null> {
    await this.postRepository.update(id, updates);
    return this.findById(id);
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.postRepository.delete(id);
    return result.affected ? result.affected > 0 : false;
  }

  private toDomain(postEntity: PostEntity): Post {
    return new Post(
      postEntity.id,
      postEntity.title,
      postEntity.slug,
      postEntity.content,
      postEntity.excerpt,
      postEntity.authorId,
      postEntity.isPublished,
      postEntity.bannerImageUrl,
      postEntity.thumbnailImageUrl,
      postEntity.categoryId,
      postEntity.publishedAt,
      postEntity.createdAt,
      postEntity.updatedAt,
    );
  }
}
