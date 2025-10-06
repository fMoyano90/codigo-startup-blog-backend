import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';
import { ICommentRepository } from '../../domain/repositories/comment.repository.interface';
import { Comment, CommentStatus } from '../../domain/entities/comment.entity';
import { CommentEntity } from './comment.entity';

@Injectable()
export class TypeOrmCommentRepository implements ICommentRepository {
  constructor(
    @InjectRepository(CommentEntity)
    private readonly commentRepository: Repository<CommentEntity>,
  ) {}

  async create(comment: Comment): Promise<Comment> {
    const commentEntity = this.commentRepository.create({
      id: comment.id,
      postId: comment.postId,
      authorName: comment.authorName,
      authorEmail: comment.authorEmail,
      content: comment.content,
      status: comment.status,
      parentCommentId: comment.parentCommentId,
      createdAt: comment.createdAt,
      updatedAt: comment.updatedAt,
    });

    const savedEntity = await this.commentRepository.save(commentEntity);
    return this.toDomain(savedEntity);
  }

  async findById(id: string): Promise<Comment | null> {
    const commentEntity = await this.commentRepository.findOne({
      where: { id },
      relations: ['replies'],
    });

    return commentEntity ? this.toDomain(commentEntity) : null;
  }

  async findByPostId(postId: string): Promise<Comment[]> {
    const commentEntities = await this.commentRepository.find({
      where: {
        postId,
        parentCommentId: IsNull(), // Solo comentarios de nivel superior
        status: CommentStatus.APPROVED, // Solo aprobados
      },
      relations: ['replies'],
      order: { createdAt: 'DESC' },
    });

    return commentEntities.map((entity) => this.toDomain(entity));
  }

  async findReplies(parentCommentId: string): Promise<Comment[]> {
    const commentEntities = await this.commentRepository.find({
      where: {
        parentCommentId,
        status: CommentStatus.APPROVED,
      },
      order: { createdAt: 'ASC' },
    });

    return commentEntities.map((entity) => this.toDomain(entity));
  }

  async update(id: string, updates: Partial<Comment>): Promise<Comment | null> {
    await this.commentRepository.update(id, {
      ...updates,
      updatedAt: new Date(),
    });

    return this.findById(id);
  }

  async updateStatus(
    id: string,
    status: CommentStatus,
  ): Promise<Comment | null> {
    await this.commentRepository.update(id, {
      status,
      updatedAt: new Date(),
    });

    return this.findById(id);
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.commentRepository.delete(id);
    return (result.affected ?? 0) > 0;
  }

  async countByPost(postId: string): Promise<number> {
    return this.commentRepository.count({
      where: {
        postId,
        status: CommentStatus.APPROVED,
      },
    });
  }

  private toDomain(entity: CommentEntity): Comment {
    return new Comment(
      entity.id,
      entity.postId,
      entity.authorName,
      entity.authorEmail,
      entity.content,
      entity.status as CommentStatus,
      entity.parentCommentId,
      entity.createdAt,
      entity.updatedAt,
    );
  }
}
