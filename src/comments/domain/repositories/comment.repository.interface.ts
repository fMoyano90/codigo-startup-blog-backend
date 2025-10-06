import { Comment, CommentStatus } from '../entities/comment.entity';

export const COMMENT_REPOSITORY = Symbol('COMMENT_REPOSITORY');

export interface ICommentRepository {
  create(comment: Comment): Promise<Comment>;
  findById(id: string): Promise<Comment | null>;
  findByPostId(postId: string): Promise<Comment[]>;
  findReplies(parentCommentId: string): Promise<Comment[]>;
  update(id: string, updates: Partial<Comment>): Promise<Comment | null>;
  updateStatus(id: string, status: CommentStatus): Promise<Comment | null>;
  delete(id: string): Promise<boolean>;
  countByPost(postId: string): Promise<number>;
}
