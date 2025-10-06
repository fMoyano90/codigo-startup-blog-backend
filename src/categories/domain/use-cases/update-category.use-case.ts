import { Inject, Injectable } from '@nestjs/common';
import { Category } from '../entities/category.entity';
import {
  ICategoryRepository,
  CATEGORY_REPOSITORY,
} from '../repositories/category.repository.interface';

@Injectable()
export class UpdateCategoryUseCase {
  constructor(
    @Inject(CATEGORY_REPOSITORY)
    private readonly categoryRepository: ICategoryRepository,
  ) {}

  async execute(
    id: string,
    updates: Partial<Category>,
  ): Promise<Category | null> {
    return this.categoryRepository.update(id, {
      ...updates,
      updatedAt: new Date(),
    });
  }
}
