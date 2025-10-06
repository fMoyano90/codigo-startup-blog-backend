import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CategoriesController } from './categories.controller';
import { CategoryEntity } from './infrastructure/persistence/category.entity';
import { TypeOrmCategoryRepository } from './infrastructure/persistence/typeorm-category.repository';
import { CATEGORY_REPOSITORY } from './domain/repositories/category.repository.interface';

// Use cases
import { CreateCategoryUseCase } from './domain/use-cases/create-category.use-case';
import { GetAllCategoriesUseCase } from './domain/use-cases/get-all-categories.use-case';
import { GetCategoryByIdUseCase } from './domain/use-cases/get-category-by-id.use-case';
import { UpdateCategoryUseCase } from './domain/use-cases/update-category.use-case';
import { DeleteCategoryUseCase } from './domain/use-cases/delete-category.use-case';

@Module({
  imports: [TypeOrmModule.forFeature([CategoryEntity])],
  controllers: [CategoriesController],
  providers: [
    {
      provide: CATEGORY_REPOSITORY,
      useClass: TypeOrmCategoryRepository,
    },
    CreateCategoryUseCase,
    GetAllCategoriesUseCase,
    GetCategoryByIdUseCase,
    UpdateCategoryUseCase,
    DeleteCategoryUseCase,
  ],
  exports: [CATEGORY_REPOSITORY],
})
export class CategoriesModule {}
