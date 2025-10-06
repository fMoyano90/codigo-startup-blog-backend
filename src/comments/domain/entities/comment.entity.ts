export enum CommentStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
}

export class Comment {
  id: string;
  postId: string;
  authorName: string;
  authorEmail: string;
  content: string;
  status: CommentStatus;
  parentCommentId?: string;
  createdAt: Date;
  updatedAt: Date;

  constructor(
    id: string,
    postId: string,
    authorName: string,
    authorEmail: string,
    content: string,
    status: CommentStatus = CommentStatus.PENDING,
    parentCommentId?: string,
    createdAt: Date = new Date(),
    updatedAt: Date = new Date(),
  ) {
    this.id = id;
    this.postId = postId;
    this.authorName = authorName;
    this.authorEmail = authorEmail;
    this.content = content;
    this.status = status;
    this.parentCommentId = parentCommentId;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }
}
