import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ICategoryRepository } from '../../domain/repositories/category.repository.interface';
import { Category } from '../../domain/entities/category.entity';
import { CategoryEntity } from './category.entity';

@Injectable()
export class TypeOrmCategoryRepository implements ICategoryRepository {
  constructor(
    @InjectRepository(CategoryEntity)
    private readonly categoryRepository: Repository<CategoryEntity>,
  ) {}

  async create(category: Category): Promise<Category> {
    const categoryEntity = this.categoryRepository.create({
      id: category.id,
      name: category.name,
      slug: category.slug,
      description: category.description,
      createdAt: category.createdAt,
      updatedAt: category.updatedAt,
    });

    const savedEntity = await this.categoryRepository.save(categoryEntity);
    return this.toDomain(savedEntity);
  }

  async findById(id: string): Promise<Category | null> {
    const categoryEntity = await this.categoryRepository.findOne({
      where: { id },
    });

    return categoryEntity ? this.toDomain(categoryEntity) : null;
  }

  async findBySlug(slug: string): Promise<Category | null> {
    const categoryEntity = await this.categoryRepository.findOne({
      where: { slug },
    });

    return categoryEntity ? this.toDomain(categoryEntity) : null;
  }

  async findAll(): Promise<Category[]> {
    const categoryEntities = await this.categoryRepository.find({
      order: { name: 'ASC' },
    });

    return categoryEntities.map((entity) => this.toDomain(entity));
  }

  async update(
    id: string,
    updates: Partial<Category>,
  ): Promise<Category | null> {
    await this.categoryRepository.update(id, {
      ...updates,
      updatedAt: new Date(),
    });

    return this.findById(id);
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.categoryRepository.delete(id);
    return (result.affected ?? 0) > 0;
  }

  private toDomain(entity: CategoryEntity): Category {
    return new Category(
      entity.id,
      entity.name,
      entity.slug,
      entity.description,
      entity.createdAt,
      entity.updatedAt,
    );
  }
}
