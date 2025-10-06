import {
  Entity,
  PrimaryColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  ManyToMany,
  OneToMany,
  JoinColumn,
  JoinTable,
} from 'typeorm';
import { AdminUserEntity } from '../../../admin/infrastructure/persistence/admin-user.entity';
import { CategoryEntity } from '../../../categories/infrastructure/persistence/category.entity';
import { TagEntity } from '../../../tags/infrastructure/persistence/tag.entity';
import { CommentEntity } from '../../../comments/infrastructure/persistence/comment.entity';

@Entity('posts')
export class PostEntity {
  @PrimaryColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 255 })
  title: string;

  @Column({ type: 'varchar', length: 255, unique: true })
  slug: string;

  @Column({ type: 'text' })
  content: string;

  @Column({ type: 'text' })
  excerpt: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  bannerImageUrl?: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  thumbnailImageUrl?: string;

  @Column({ type: 'uuid' })
  authorId: string;

  @ManyToOne(() => AdminUserEntity, { eager: true })
  @JoinColumn({ name: 'authorId' })
  author: AdminUserEntity;

  @Column({ type: 'uuid', nullable: true })
  categoryId?: string;

  @ManyToOne(() => CategoryEntity, (category) => category.posts)
  @JoinColumn({ name: 'categoryId' })
  category?: CategoryEntity;

  @ManyToMany(() => TagEntity, (tag) => tag.posts)
  @JoinTable({
    name: 'posts_tags',
    joinColumn: { name: 'postId', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'tagId', referencedColumnName: 'id' },
  })
  tags: TagEntity[];

  @OneToMany(() => CommentEntity, (comment) => comment.post)
  comments: CommentEntity[];

  @Column({ type: 'boolean', default: false })
  isPublished: boolean;

  @Column({ type: 'timestamp', nullable: true })
  publishedAt?: Date;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}
