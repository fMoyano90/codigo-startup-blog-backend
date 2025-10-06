import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CommentsController } from './comments.controller';
import { CommentEntity } from './infrastructure/persistence/comment.entity';
import { TypeOrmCommentRepository } from './infrastructure/persistence/typeorm-comment.repository';
import { COMMENT_REPOSITORY } from './domain/repositories/comment.repository.interface';

// Use cases
import { CreateCommentUseCase } from './domain/use-cases/create-comment.use-case';
import { GetCommentsByPostUseCase } from './domain/use-cases/get-comments-by-post.use-case';
import { ModerateCommentUseCase } from './domain/use-cases/moderate-comment.use-case';
import { DeleteCommentUseCase } from './domain/use-cases/delete-comment.use-case';

@Module({
  imports: [TypeOrmModule.forFeature([CommentEntity])],
  controllers: [CommentsController],
  providers: [
    {
      provide: COMMENT_REPOSITORY,
      useClass: TypeOrmCommentRepository,
    },
    CreateCommentUseCase,
    GetCommentsByPostUseCase,
    ModerateCommentUseCase,
    DeleteCommentUseCase,
  ],
  exports: [COMMENT_REPOSITORY, TypeOrmModule],
})
export class CommentsModule {}
