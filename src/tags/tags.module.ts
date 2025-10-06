import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TagsController } from './tags.controller';
import { TagEntity } from './infrastructure/persistence/tag.entity';
import { TypeOrmTagRepository } from './infrastructure/persistence/typeorm-tag.repository';
import { TAG_REPOSITORY } from './domain/repositories/tag.repository.interface';

// Use cases
import { CreateTagUseCase } from './domain/use-cases/create-tag.use-case';
import { GetAllTagsUseCase } from './domain/use-cases/get-all-tags.use-case';
import { GetTagByIdUseCase } from './domain/use-cases/get-tag-by-id.use-case';
import { UpdateTagUseCase } from './domain/use-cases/update-tag.use-case';
import { DeleteTagUseCase } from './domain/use-cases/delete-tag.use-case';

@Module({
  imports: [TypeOrmModule.forFeature([TagEntity])],
  controllers: [TagsController],
  providers: [
    {
      provide: TAG_REPOSITORY,
      useClass: TypeOrmTagRepository,
    },
    CreateTagUseCase,
    GetAllTagsUseCase,
    GetTagByIdUseCase,
    UpdateTagUseCase,
    DeleteTagUseCase,
  ],
  exports: [TAG_REPOSITORY, TypeOrmModule],
})
export class TagsModule {}
