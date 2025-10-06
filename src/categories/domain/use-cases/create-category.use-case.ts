import { Inject, Injectable } from '@nestjs/common';
import { Category } from '../entities/category.entity';
import {
  ICategoryRepository,
  CATEGORY_REPOSITORY,
} from '../repositories/category.repository.interface';
import { randomUUID } from 'crypto';

@Injectable()
export class CreateCategoryUseCase {
  constructor(
    @Inject(CATEGORY_REPOSITORY)
    private readonly categoryRepository: ICategoryRepository,
  ) {}

  async execute(
    name: string,
    slug: string,
    description?: string,
  ): Promise<Category> {
    const category = new Category(randomUUID(), name, slug, description);
    return this.categoryRepository.create(category);
  }
}
