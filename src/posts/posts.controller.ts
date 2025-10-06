import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  Put,
  Delete,
  UseGuards,
  HttpCode,
  HttpStatus,
  Query,
  UseInterceptors,
  UploadedFiles as UploadedFilesDecorator,
  Inject,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiBody,
  ApiConsumes,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { CreatePostUseCase } from './domain/use-cases/create-post.use-case';
import { GetPostByIdUseCase } from './domain/use-cases/get-post-by-id.use-case';
import { GetPostBySlugUseCase } from './domain/use-cases/get-post-by-slug.use-case';
import { GetAllPostsUseCase } from './domain/use-cases/get-all-posts.use-case';
import { UpdatePostUseCase } from './domain/use-cases/update-post.use-case';
import { DeletePostUseCase } from './domain/use-cases/delete-post.use-case';
import { AddTagsToPostUseCase } from './domain/use-cases/add-tags-to-post.use-case';
import { SearchPostsUseCase } from './domain/use-cases/search-posts.use-case';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { SearchPostsDto } from './dto/search-posts.dto';
import { FilterPostsDto } from './dto/filter-posts.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import {
  IStorageService,
  STORAGE_SERVICE,
  UploadedFile,
} from '../storage/interfaces/storage.interface';
import {
  ITagRepository,
  TAG_REPOSITORY,
} from '../tags/domain/repositories/tag.repository.interface';
import { generateSlug } from './utils/slug.util';

@ApiTags('Posts')
@Controller('posts')
export class PostsController {
  constructor(
    private readonly createPostUseCase: CreatePostUseCase,
    private readonly getPostByIdUseCase: GetPostByIdUseCase,
    private readonly getPostBySlugUseCase: GetPostBySlugUseCase,
    private readonly getAllPostsUseCase: GetAllPostsUseCase,
    private readonly updatePostUseCase: UpdatePostUseCase,
    private readonly deletePostUseCase: DeletePostUseCase,
    private readonly addTagsToPostUseCase: AddTagsToPostUseCase,
    private readonly searchPostsUseCase: SearchPostsUseCase,
    @Inject(STORAGE_SERVICE)
    private readonly storageService: IStorageService,
    @Inject(TAG_REPOSITORY)
    private readonly tagRepository: ITagRepository,
  ) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: 'Crear nuevo post',
    description:
      'Crea un nuevo post del blog. El slug se genera automáticamente desde el título. Requiere autenticación.',
  })
  @ApiBody({ type: CreatePostDto })
  @ApiResponse({
    status: 201,
    description: 'Post creado exitosamente',
    schema: {
      example: {
        id: 'uuid',
        title: 'Introducción a NestJS',
        slug: 'introduccion-a-nestjs',
        content: '<h1>Introducción</h1>...',
        excerpt: 'Descubre NestJS...',
        authorId: 'admin-uuid',
        isPublished: false,
        createdAt: '2025-10-02T10:00:00.000Z',
        updatedAt: '2025-10-02T10:00:00.000Z',
      },
    },
  })
  @ApiResponse({ status: 401, description: 'No autorizado' })
  @ApiResponse({ status: 400, description: 'Datos inválidos' })
  async createPost(@Body() createPostDto: CreatePostDto) {
    // Generate slug from title
    const slug = generateSlug(createPostDto.title);

    const post = await this.createPostUseCase.execute(
      createPostDto.title,
      slug,
      createPostDto.content,
      createPostDto.excerpt,
      createPostDto.authorId,
      createPostDto.bannerImageUrl,
      createPostDto.thumbnailImageUrl,
      createPostDto.categoryId,
    );

    // Agregar tags si existen
    if (createPostDto.tagIds && createPostDto.tagIds.length > 0) {
      await this.addTagsToPostUseCase.execute(post.id, createPostDto.tagIds);
    }

    return post;
  }

  @Post('upload-images')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: 'banner', maxCount: 1 },
      { name: 'thumbnail', maxCount: 1 },
    ]),
  )
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: 'Subir imágenes del post',
    description:
      'Sube imágenes banner y/o thumbnail para un post. Ambas opcionales pero al menos una requerida.',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        banner: {
          type: 'string',
          format: 'binary',
          description: 'Imagen banner rectangular (JPEG, PNG, WEBP, max 5MB)',
        },
        thumbnail: {
          type: 'string',
          format: 'binary',
          description: 'Imagen thumbnail cuadrada (JPEG, PNG, WEBP, max 5MB)',
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Imágenes subidas exitosamente',
    schema: {
      example: {
        bannerUrl: 'https://climadigitalstorage.blob.core.windows.net/...',
        thumbnailUrl: 'https://climadigitalstorage.blob.core.windows.net/...',
        message: 'Images uploaded successfully',
      },
    },
  })
  @ApiResponse({ status: 401, description: 'No autorizado' })
  @ApiResponse({ status: 400, description: 'Archivos inválidos' })
  async uploadImages(
    @UploadedFilesDecorator()
    files: {
      banner?: UploadedFile[];
      thumbnail?: UploadedFile[];
    },
  ) {
    if (!files || (!files.banner && !files.thumbnail)) {
      throw new BadRequestException('No files uploaded');
    }

    const allowedMimeTypes = [
      'image/jpeg',
      'image/png',
      'image/jpg',
      'image/webp',
    ];
    const maxSize = 5 * 1024 * 1024; // 5MB

    const result: { bannerUrl?: string; thumbnailUrl?: string } = {};

    // Process banner image
    if (files.banner && files.banner[0]) {
      const banner = files.banner[0];

      if (!allowedMimeTypes.includes(banner.mimetype)) {
        throw new BadRequestException(
          'Banner: Only image files (JPEG, PNG, WEBP) are allowed',
        );
      }

      if (banner.size > maxSize) {
        throw new BadRequestException('Banner: File size cannot exceed 5MB');
      }

      result.bannerUrl = await this.storageService.upload(
        banner,
        'posts/banners',
      );
    }

    // Process thumbnail image
    if (files.thumbnail && files.thumbnail[0]) {
      const thumbnail = files.thumbnail[0];

      if (!allowedMimeTypes.includes(thumbnail.mimetype)) {
        throw new BadRequestException(
          'Thumbnail: Only image files (JPEG, PNG, WEBP) are allowed',
        );
      }

      if (thumbnail.size > maxSize) {
        throw new BadRequestException('Thumbnail: File size cannot exceed 5MB');
      }

      result.thumbnailUrl = await this.storageService.upload(
        thumbnail,
        'posts/thumbnails',
      );
    }

    return {
      ...result,
      message: 'Images uploaded successfully',
    };
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Listar posts con paginación y filtros',
    description:
      'Obtiene lista de posts ordenados por fecha. Soporta paginación y filtros avanzados por categoría, autor, rango de fechas y estado de publicación.',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    description: 'Número de página (default: 1)',
    example: 1,
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    description: 'Posts por página (default: 10, max: 100)',
    example: 10,
  })
  @ApiQuery({
    name: 'categoryId',
    required: false,
    description: 'Filtrar por ID de categoría',
    example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
  })
  @ApiQuery({
    name: 'authorId',
    required: false,
    description: 'Filtrar por ID de autor (admin user)',
    example: 'b2c3d4e5-f6a7-8901-bcde-f12345678901',
  })
  @ApiQuery({
    name: 'startDate',
    required: false,
    description: 'Fecha de inicio para filtro de rango (ISO 8601)',
    example: '2025-01-01T00:00:00.000Z',
  })
  @ApiQuery({
    name: 'endDate',
    required: false,
    description: 'Fecha de fin para filtro de rango (ISO 8601)',
    example: '2025-12-31T23:59:59.999Z',
  })
  @ApiQuery({
    name: 'isPublished',
    required: false,
    type: Boolean,
    description: 'Mostrar solo posts publicados (default: undefined = todos)',
    example: true,
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de posts con metadata de paginación',
    schema: {
      example: {
        data: [
          {
            id: 'uuid',
            title: 'Post 1',
            slug: 'post-1',
            excerpt: 'Resumen...',
            categoryId: 'category-uuid',
            authorId: 'author-uuid',
            isPublished: true,
            createdAt: '2025-10-02T10:00:00.000Z',
          },
        ],
        total: 25,
        page: 1,
        limit: 10,
        totalPages: 3,
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Parámetros inválidos',
  })
  async getAllPosts(@Query() filterDto: FilterPostsDto) {
    const page = filterDto.page ?? 1;
    const limit = filterDto.limit ?? 10;

    if (page < 1) {
      throw new BadRequestException('Page must be a positive number');
    }

    if (limit < 1 || limit > 100) {
      throw new BadRequestException('Limit must be between 1 and 100');
    }

    // Convert string dates to Date objects if provided
    const startDate = filterDto.startDate
      ? new Date(filterDto.startDate)
      : undefined;
    const endDate = filterDto.endDate ? new Date(filterDto.endDate) : undefined;

    return this.getAllPostsUseCase.execute({
      page,
      limit,
      categoryId: filterDto.categoryId,
      authorId: filterDto.authorId,
      startDate,
      endDate,
      isPublished: filterDto.isPublished,
    });
  }

  @Get('search/posts')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Buscar posts con filtros avanzados',
    description:
      'Búsqueda full-text en posts usando PostgreSQL. Permite buscar por texto en título, contenido y excerpt. Soporta filtros por categoría, tags y estado de publicación. Los resultados se ordenan por relevancia cuando hay texto de búsqueda.',
  })
  @ApiQuery({
    name: 'query',
    required: false,
    description:
      'Texto a buscar en título, contenido y excerpt. Usa búsqueda full-text de PostgreSQL con ranking de relevancia.',
    example: 'nestjs typescript',
  })
  @ApiQuery({
    name: 'categoryId',
    required: false,
    description: 'Filtrar por ID de categoría',
    example: 'uuid-categoria',
  })
  @ApiQuery({
    name: 'tagIds',
    required: false,
    isArray: true,
    description:
      'Filtrar por IDs de tags (puede ser múltiple). Ejemplo: tagIds=uuid1&tagIds=uuid2',
    example: ['uuid-tag-1', 'uuid-tag-2'],
  })
  @ApiQuery({
    name: 'onlyPublished',
    required: false,
    type: Boolean,
    description: 'Mostrar solo posts publicados (default: true)',
    example: true,
  })
  @ApiQuery({
    name: 'page',
    required: false,
    description: 'Número de página (default: 1)',
    example: 1,
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    description: 'Posts por página (default: 10, max: 50)',
    example: 10,
  })
  @ApiResponse({
    status: 200,
    description: 'Resultados de búsqueda con metadata de paginación',
    schema: {
      example: {
        data: [
          {
            id: 'uuid',
            title: 'Introducción a NestJS y TypeScript',
            slug: 'introduccion-nestjs-typescript',
            excerpt: 'Guía completa para empezar con NestJS...',
            categoryId: 'uuid-categoria',
            isPublished: true,
            createdAt: '2025-10-02T10:00:00.000Z',
          },
        ],
        total: 15,
        page: 1,
        limit: 10,
        totalPages: 2,
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Parámetros de búsqueda inválidos',
  })
  async searchPosts(@Query() searchDto: SearchPostsDto) {
    return this.searchPostsUseCase.execute({
      query: searchDto.query,
      categoryId: searchDto.categoryId,
      tagIds: searchDto.tagIds,
      onlyPublished: searchDto.onlyPublished ?? true,
      page: searchDto.page ?? 1,
      limit: searchDto.limit ?? 10,
    });
  }

  @Get(':slugOrId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Obtener post por slug o ID',
    description:
      'Obtiene un post específico. Busca primero por slug, luego por UUID.',
  })
  @ApiParam({
    name: 'slugOrId',
    description: 'Slug URL-friendly o UUID del post',
    example: 'introduccion-a-nestjs',
  })
  @ApiResponse({
    status: 200,
    description: 'Post encontrado',
    schema: {
      example: {
        id: 'uuid',
        title: 'Introducción a NestJS',
        slug: 'introduccion-a-nestjs',
        content: '<h1>...</h1>',
        excerpt: 'Descubre...',
        isPublished: true,
        createdAt: '2025-10-02T10:00:00.000Z',
      },
    },
  })
  @ApiResponse({ status: 404, description: 'Post no encontrado' })
  async getPost(@Param('slugOrId') slugOrId: string) {
    // Try to get by slug first
    let post = await this.getPostBySlugUseCase.execute(slugOrId);

    // If not found, try by ID
    if (!post) {
      post = await this.getPostByIdUseCase.execute(slugOrId);
    }

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    return post;
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: 'Actualizar post',
    description:
      'Actualiza un post existente. Si cambia el título, regenera el slug. Si se publica, establece publishedAt.',
  })
  @ApiParam({
    name: 'id',
    description: 'UUID del post',
    example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
  })
  @ApiBody({ type: UpdatePostDto })
  @ApiResponse({
    status: 200,
    description: 'Post actualizado exitosamente',
  })
  @ApiResponse({ status: 401, description: 'No autorizado' })
  @ApiResponse({ status: 404, description: 'Post no encontrado' })
  @ApiResponse({ status: 400, description: 'Datos inválidos' })
  async updatePost(
    @Param('id') id: string,
    @Body() updatePostDto: UpdatePostDto,
  ) {
    const updates: Partial<{
      title?: string;
      content?: string;
      excerpt?: string;
      bannerImageUrl?: string;
      thumbnailImageUrl?: string;
      isPublished?: boolean;
      slug?: string;
      publishedAt?: Date;
    }> = {
      ...updatePostDto,
    };

    // If title is being updated, regenerate slug
    if (updatePostDto.title) {
      updates.slug = generateSlug(updatePostDto.title);
    }

    // If isPublished is being set to true and wasn't published before, set publishedAt
    if (updatePostDto.isPublished) {
      const existingPost = await this.getPostByIdUseCase.execute(id);
      if (existingPost && !existingPost.isPublished) {
        updates.publishedAt = new Date();
      }
    }

    const post = await this.updatePostUseCase.execute(id, updates);

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    // Actualizar tags si existen en el DTO
    if (updatePostDto.tagIds !== undefined) {
      await this.addTagsToPostUseCase.execute(id, updatePostDto.tagIds);
    }

    return post;
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: 'Eliminar post',
    description: 'Elimina un post permanentemente del sistema.',
  })
  @ApiParam({
    name: 'id',
    description: 'UUID del post a eliminar',
    example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
  })
  @ApiResponse({ status: 204, description: 'Post eliminado exitosamente' })
  @ApiResponse({ status: 401, description: 'No autorizado' })
  @ApiResponse({ status: 404, description: 'Post no encontrado' })
  async deletePost(@Param('id') id: string) {
    const deleted = await this.deletePostUseCase.execute(id);

    if (!deleted) {
      throw new NotFoundException('Post not found');
    }
  }
}
