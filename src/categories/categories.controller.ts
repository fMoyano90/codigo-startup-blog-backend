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
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { CreateCategoryUseCase } from './domain/use-cases/create-category.use-case';
import { GetAllCategoriesUseCase } from './domain/use-cases/get-all-categories.use-case';
import { GetCategoryByIdUseCase } from './domain/use-cases/get-category-by-id.use-case';
import { UpdateCategoryUseCase } from './domain/use-cases/update-category.use-case';
import { DeleteCategoryUseCase } from './domain/use-cases/delete-category.use-case';

@ApiTags('Categories')
@Controller('categories')
export class CategoriesController {
  constructor(
    private readonly createCategoryUseCase: CreateCategoryUseCase,
    private readonly getAllCategoriesUseCase: GetAllCategoriesUseCase,
    private readonly getCategoryByIdUseCase: GetCategoryByIdUseCase,
    private readonly updateCategoryUseCase: UpdateCategoryUseCase,
    private readonly deleteCategoryUseCase: DeleteCategoryUseCase,
  ) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Crear una nueva categoría' })
  @ApiBody({ type: CreateCategoryDto })
  @ApiResponse({
    status: 201,
    description: 'Categoría creada exitosamente',
    schema: {
      example: {
        id: 'c3d4e5f6-g7h8-9012-ijkl-mn3456789012',
        name: 'Desarrollo Web',
        slug: 'desarrollo-web',
        description: 'Artículos sobre desarrollo web',
        createdAt: '2024-01-20T10:00:00Z',
        updatedAt: '2024-01-20T10:00:00Z',
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Datos inválidos' })
  @ApiResponse({ status: 401, description: 'No autorizado' })
  async createCategory(@Body() createCategoryDto: CreateCategoryDto) {
    const slug = this.generateSlug(createCategoryDto.name);

    return this.createCategoryUseCase.execute(
      createCategoryDto.name,
      slug,
      createCategoryDto.description,
    );
  }

  @Get()
  @ApiOperation({ summary: 'Obtener todas las categorías' })
  @ApiResponse({
    status: 200,
    description: 'Lista de categorías',
    schema: {
      example: [
        {
          id: 'c3d4e5f6-g7h8-9012-ijkl-mn3456789012',
          name: 'Desarrollo Web',
          slug: 'desarrollo-web',
          description: 'Artículos sobre desarrollo web',
          createdAt: '2024-01-20T10:00:00Z',
          updatedAt: '2024-01-20T10:00:00Z',
        },
      ],
    },
  })
  async getAllCategories() {
    return this.getAllCategoriesUseCase.execute();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener una categoría por ID' })
  @ApiParam({
    name: 'id',
    description: 'UUID de la categoría',
    example: 'c3d4e5f6-g7h8-9012-ijkl-mn3456789012',
  })
  @ApiResponse({
    status: 200,
    description: 'Categoría encontrada',
    schema: {
      example: {
        id: 'c3d4e5f6-g7h8-9012-ijkl-mn3456789012',
        name: 'Desarrollo Web',
        slug: 'desarrollo-web',
        description: 'Artículos sobre desarrollo web',
        createdAt: '2024-01-20T10:00:00Z',
        updatedAt: '2024-01-20T10:00:00Z',
      },
    },
  })
  @ApiResponse({ status: 404, description: 'Categoría no encontrada' })
  async getCategoryById(@Param('id') id: string) {
    return this.getCategoryByIdUseCase.execute(id);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Actualizar una categoría' })
  @ApiParam({
    name: 'id',
    description: 'UUID de la categoría',
    example: 'c3d4e5f6-g7h8-9012-ijkl-mn3456789012',
  })
  @ApiBody({ type: UpdateCategoryDto })
  @ApiResponse({
    status: 200,
    description: 'Categoría actualizada',
    schema: {
      example: {
        id: 'c3d4e5f6-g7h8-9012-ijkl-mn3456789012',
        name: 'Desarrollo Frontend',
        slug: 'desarrollo-frontend',
        description: 'Todo sobre desarrollo frontend',
        createdAt: '2024-01-20T10:00:00Z',
        updatedAt: '2024-01-20T12:00:00Z',
      },
    },
  })
  @ApiResponse({ status: 404, description: 'Categoría no encontrada' })
  @ApiResponse({ status: 401, description: 'No autorizado' })
  async updateCategory(
    @Param('id') id: string,
    @Body() updateCategoryDto: UpdateCategoryDto,
  ) {
    const updates: Partial<{
      name?: string;
      slug?: string;
      description?: string;
    }> = { ...updateCategoryDto };

    // Si se actualiza el nombre, generar nuevo slug
    if (updateCategoryDto.name) {
      updates.slug = this.generateSlug(updateCategoryDto.name);
    }

    return this.updateCategoryUseCase.execute(id, updates);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Eliminar una categoría' })
  @ApiParam({
    name: 'id',
    description: 'UUID de la categoría',
    example: 'c3d4e5f6-g7h8-9012-ijkl-mn3456789012',
  })
  @ApiResponse({ status: 204, description: 'Categoría eliminada' })
  @ApiResponse({ status: 404, description: 'Categoría no encontrada' })
  @ApiResponse({ status: 401, description: 'No autorizado' })
  async deleteCategory(@Param('id') id: string) {
    await this.deleteCategoryUseCase.execute(id);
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
