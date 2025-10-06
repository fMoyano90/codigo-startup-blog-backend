import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBearerAuth,
  ApiBody,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateTagDto } from './dto/create-tag.dto';
import { UpdateTagDto } from './dto/update-tag.dto';
import { CreateTagUseCase } from './domain/use-cases/create-tag.use-case';
import { GetAllTagsUseCase } from './domain/use-cases/get-all-tags.use-case';
import { GetTagByIdUseCase } from './domain/use-cases/get-tag-by-id.use-case';
import { UpdateTagUseCase } from './domain/use-cases/update-tag.use-case';
import { DeleteTagUseCase } from './domain/use-cases/delete-tag.use-case';

@ApiTags('Tags')
@Controller('tags')
export class TagsController {
  constructor(
    private readonly createTagUseCase: CreateTagUseCase,
    private readonly getAllTagsUseCase: GetAllTagsUseCase,
    private readonly getTagByIdUseCase: GetTagByIdUseCase,
    private readonly updateTagUseCase: UpdateTagUseCase,
    private readonly deleteTagUseCase: DeleteTagUseCase,
  ) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Crear un nuevo tag' })
  @ApiBody({ type: CreateTagDto })
  @ApiResponse({
    status: 201,
    description: 'Tag creado exitosamente',
    schema: {
      example: {
        id: 't1a2g3i4-d5e6-7890-bcde-f123456789ab',
        name: 'TypeScript',
        slug: 'typescript',
        description: 'Artículos sobre TypeScript',
        createdAt: '2024-01-20T10:00:00Z',
        updatedAt: '2024-01-20T10:00:00Z',
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Datos inválidos' })
  @ApiResponse({ status: 401, description: 'No autorizado' })
  async createTag(@Body() createTagDto: CreateTagDto) {
    const slug = this.generateSlug(createTagDto.name);

    return this.createTagUseCase.execute(
      createTagDto.name,
      slug,
      createTagDto.description,
    );
  }

  @Get()
  @ApiOperation({ summary: 'Obtener todos los tags' })
  @ApiResponse({
    status: 200,
    description: 'Lista de tags',
    schema: {
      example: [
        {
          id: 't1a2g3i4-d5e6-7890-bcde-f123456789ab',
          name: 'TypeScript',
          slug: 'typescript',
          description: 'Artículos sobre TypeScript',
          createdAt: '2024-01-20T10:00:00Z',
          updatedAt: '2024-01-20T10:00:00Z',
        },
        {
          id: 't2b3c4d5-e6f7-8901-cdef-23456789abcd',
          name: 'React',
          slug: 'react',
          description: 'Framework de UI',
          createdAt: '2024-01-20T11:00:00Z',
          updatedAt: '2024-01-20T11:00:00Z',
        },
      ],
    },
  })
  async getAllTags() {
    return this.getAllTagsUseCase.execute();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener un tag por ID' })
  @ApiParam({
    name: 'id',
    description: 'UUID del tag',
    example: 't1a2g3i4-d5e6-7890-bcde-f123456789ab',
  })
  @ApiResponse({
    status: 200,
    description: 'Tag encontrado',
    schema: {
      example: {
        id: 't1a2g3i4-d5e6-7890-bcde-f123456789ab',
        name: 'TypeScript',
        slug: 'typescript',
        description: 'Artículos sobre TypeScript',
        createdAt: '2024-01-20T10:00:00Z',
        updatedAt: '2024-01-20T10:00:00Z',
      },
    },
  })
  @ApiResponse({ status: 404, description: 'Tag no encontrado' })
  async getTagById(@Param('id') id: string) {
    return this.getTagByIdUseCase.execute(id);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Actualizar un tag' })
  @ApiParam({
    name: 'id',
    description: 'UUID del tag',
    example: 't1a2g3i4-d5e6-7890-bcde-f123456789ab',
  })
  @ApiBody({ type: UpdateTagDto })
  @ApiResponse({
    status: 200,
    description: 'Tag actualizado',
    schema: {
      example: {
        id: 't1a2g3i4-d5e6-7890-bcde-f123456789ab',
        name: 'JavaScript',
        slug: 'javascript',
        description: 'Todo sobre JavaScript moderno',
        createdAt: '2024-01-20T10:00:00Z',
        updatedAt: '2024-01-20T12:00:00Z',
      },
    },
  })
  @ApiResponse({ status: 404, description: 'Tag no encontrado' })
  @ApiResponse({ status: 401, description: 'No autorizado' })
  async updateTag(@Param('id') id: string, @Body() updateTagDto: UpdateTagDto) {
    const updates: Partial<{
      name?: string;
      slug?: string;
      description?: string;
    }> = { ...updateTagDto };

    // Si se actualiza el nombre, generar nuevo slug
    if (updateTagDto.name) {
      updates.slug = this.generateSlug(updateTagDto.name);
    }

    return this.updateTagUseCase.execute(id, updates);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Eliminar un tag' })
  @ApiParam({
    name: 'id',
    description: 'UUID del tag',
    example: 't1a2g3i4-d5e6-7890-bcde-f123456789ab',
  })
  @ApiResponse({ status: 204, description: 'Tag eliminado' })
  @ApiResponse({ status: 404, description: 'Tag no encontrado' })
  @ApiResponse({ status: 401, description: 'No autorizado' })
  async deleteTag(@Param('id') id: string) {
    await this.deleteTagUseCase.execute(id);
  }

  private generateSlug(text: string): string {
    return text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');
  }
}
