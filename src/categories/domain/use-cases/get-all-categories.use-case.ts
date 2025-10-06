import { Inject, Injectable } from '@nestjs/common';
import { Category } from '../entities/category.entity';
import {
  ICategoryRepository,
  CATEGORY_REPOSITORY,
} from '../repositories/category.repository.interface';

@Injectable()
export class GetAllCategoriesUseCase {
  constructor(
    @Inject(CATEGORY_REPOSITORY)
    private readonly categoryRepository: ICategoryRepository,
  ) {}

  async execute(): Promise<Category[]> {
    return this.categoryRepository.findAll();
  }
}
