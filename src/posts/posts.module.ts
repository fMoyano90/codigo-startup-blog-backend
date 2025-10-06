import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PostEntity } from './infrastructure/persistence/post.entity';
import { TypeOrmPostRepository } from './infrastructure/persistence/typeorm-post.repository';
import { POST_REPOSITORY } from './domain/repositories/post.repository.interface';
import { CreatePostUseCase } from './domain/use-cases/create-post.use-case';
import { GetPostByIdUseCase } from './domain/use-cases/get-post-by-id.use-case';
import { GetPostBySlugUseCase } from './domain/use-cases/get-post-by-slug.use-case';
import { GetAllPostsUseCase } from './domain/use-cases/get-all-posts.use-case';
import { UpdatePostUseCase } from './domain/use-cases/update-post.use-case';
import { DeletePostUseCase } from './domain/use-cases/delete-post.use-case';
import { AddTagsToPostUseCase } from './domain/use-cases/add-tags-to-post.use-case';
import { SearchPostsUseCase } from './domain/use-cases/search-posts.use-case';
import { PostsController } from './posts.controller';
import { StorageModule } from '../storage/storage.module';
import { TagsModule } from '../tags/tags.module';

@Module({
  imports: [TypeOrmModule.forFeature([PostEntity]), StorageModule, TagsModule],
  controllers: [PostsController],
  providers: [
    {
      provide: POST_REPOSITORY,
      useClass: TypeOrmPostRepository,
    },
    CreatePostUseCase,
    GetPostByIdUseCase,
    GetPostBySlugUseCase,
    GetAllPostsUseCase,
    UpdatePostUseCase,
    DeletePostUseCase,
    AddTagsToPostUseCase,
    SearchPostsUseCase,
  ],
  exports: [
    POST_REPOSITORY,
    CreatePostUseCase,
    GetPostByIdUseCase,
    GetPostBySlugUseCase,
    GetAllPostsUseCase,
    UpdatePostUseCase,
    DeletePostUseCase,
  ],
})
export class PostsModule {}
