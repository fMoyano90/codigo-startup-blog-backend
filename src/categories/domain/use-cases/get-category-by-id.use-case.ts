import { Inject, Injectable } from '@nestjs/common';
import { Category } from '../entities/category.entity';
import {
  ICategoryRepository,
  CATEGORY_REPOSITORY,
} from '../repositories/category.repository.interface';

@Injectable()
export class GetCategoryByIdUseCase {
  constructor(
    @Inject(CATEGORY_REPOSITORY)
    private readonly categoryRepository: ICategoryRepository,
  ) {}

  async execute(id: string): Promise<Category | null> {
    return this.categoryRepository.findById(id);
  }
}
