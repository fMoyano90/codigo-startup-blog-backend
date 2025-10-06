export class Post {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  bannerImageUrl?: string;
  thumbnailImageUrl?: string;
  authorId: string;
  categoryId?: string;
  isPublished: boolean;
  publishedAt?: Date;
  createdAt: Date;
  updatedAt: Date;

  constructor(
    id: string,
    title: string,
    slug: string,
    content: string,
    excerpt: string,
    authorId: string,
    isPublished: boolean = false,
    bannerImageUrl?: string,
    thumbnailImageUrl?: string,
    categoryId?: string,
    publishedAt?: Date,
    createdAt: Date = new Date(),
    updatedAt: Date = new Date(),
  ) {
    this.id = id;
    this.title = title;
    this.slug = slug;
    this.content = content;
    this.excerpt = excerpt;
    this.authorId = authorId;
    this.categoryId = categoryId;
    this.isPublished = isPublished;
    this.bannerImageUrl = bannerImageUrl;
    this.thumbnailImageUrl = thumbnailImageUrl;
    this.publishedAt = publishedAt;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }
}
