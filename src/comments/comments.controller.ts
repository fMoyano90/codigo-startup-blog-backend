import {
  Controller,
  Get,
  Post,
  Delete,
  Patch,
  Body,
  Param,
  HttpCode,
  HttpStatus,
  UseGuards,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiBody,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateCommentDto } from './dto/create-comment.dto';
import { ModerateCommentDto } from './dto/moderate-comment.dto';
import { CreateCommentUseCase } from './domain/use-cases/create-comment.use-case';
import { GetCommentsByPostUseCase } from './domain/use-cases/get-comments-by-post.use-case';
import { ModerateCommentUseCase } from './domain/use-cases/moderate-comment.use-case';
import { DeleteCommentUseCase } from './domain/use-cases/delete-comment.use-case';

@ApiTags('Comments')
@Controller('comments')
export class CommentsController {
  constructor(
    private readonly createCommentUseCase: CreateCommentUseCase,
    private readonly getCommentsByPostUseCase: GetCommentsByPostUseCase,
    private readonly moderateCommentUseCase: ModerateCommentUseCase,
    private readonly deleteCommentUseCase: DeleteCommentUseCase,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Crear un comentario en un post' })
  @ApiBody({ type: CreateCommentDto })
  @ApiResponse({
    status: 201,
    description: 'Comentario creado exitosamente (pendiente de moderación)',
    schema: {
      example: {
        id: 'c1o2m3m4-e5n6-7890-bcde-f123456789ab',
        postId: 'p1o2s3t4-i5d6-7890-abcd-ef1234567890',
        authorName: 'Juan Pérez',
        authorEmail: 'juan.perez@example.com',
        content: 'Excelente artículo!',
        status: 'pending',
        parentCommentId: null,
        createdAt: '2024-01-20T10:00:00Z',
        updatedAt: '2024-01-20T10:00:00Z',
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Datos inválidos' })
  async createComment(@Body() createCommentDto: CreateCommentDto) {
    return this.createCommentUseCase.execute(
      createCommentDto.postId,
      createCommentDto.authorName,
      createCommentDto.authorEmail,
      createCommentDto.content,
      createCommentDto.parentCommentId,
    );
  }

  @Get()
  @ApiOperation({ summary: 'Obtener comentarios de un post' })
  @ApiQuery({
    name: 'postId',
    description: 'UUID del post',
    example: 'p1o2s3t4-i5d6-7890-abcd-ef1234567890',
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de comentarios aprobados del post',
    schema: {
      example: [
        {
          id: 'c1o2m3m4-e5n6-7890-bcde-f123456789ab',
          postId: 'p1o2s3t4-i5d6-7890-abcd-ef1234567890',
          authorName: 'Juan Pérez',
          authorEmail: 'juan.perez@example.com',
          content: 'Excelente artículo!',
          status: 'approved',
          parentCommentId: null,
          createdAt: '2024-01-20T10:00:00Z',
          updatedAt: '2024-01-20T10:00:00Z',
        },
        {
          id: 'c2o3m4m5-e6n7-8901-cdef-23456789abcd',
          postId: 'p1o2s3t4-i5d6-7890-abcd-ef1234567890',
          authorName: 'María García',
          authorEmail: 'maria.garcia@example.com',
          content: 'Muy útil, gracias por compartir',
          status: 'approved',
          parentCommentId: 'c1o2m3m4-e5n6-7890-bcde-f123456789ab',
          createdAt: '2024-01-20T11:00:00Z',
          updatedAt: '2024-01-20T11:00:00Z',
        },
      ],
    },
  })
  @ApiResponse({ status: 400, description: 'postId inválido' })
  async getCommentsByPost(@Query('postId') postId: string) {
    return this.getCommentsByPostUseCase.execute(postId);
  }

  @Patch(':id/moderate')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Moderar un comentario (aprobar/rechazar)' })
  @ApiParam({
    name: 'id',
    description: 'UUID del comentario',
    example: 'c1o2m3m4-e5n6-7890-bcde-f123456789ab',
  })
  @ApiBody({ type: ModerateCommentDto })
  @ApiResponse({
    status: 200,
    description: 'Comentario moderado',
    schema: {
      example: {
        id: 'c1o2m3m4-e5n6-7890-bcde-f123456789ab',
        postId: 'p1o2s3t4-i5d6-7890-abcd-ef1234567890',
        authorName: 'Juan Pérez',
        authorEmail: 'juan.perez@example.com',
        content: 'Excelente artículo!',
        status: 'approved',
        parentCommentId: null,
        createdAt: '2024-01-20T10:00:00Z',
        updatedAt: '2024-01-20T12:00:00Z',
      },
    },
  })
  @ApiResponse({ status: 404, description: 'Comentario no encontrado' })
  @ApiResponse({ status: 401, description: 'No autorizado' })
  async moderateComment(
    @Param('id') id: string,
    @Body() moderateCommentDto: ModerateCommentDto,
  ) {
    return this.moderateCommentUseCase.execute(id, moderateCommentDto.status);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Eliminar un comentario' })
  @ApiParam({
    name: 'id',
    description: 'UUID del comentario',
    example: 'c1o2m3m4-e5n6-7890-bcde-f123456789ab',
  })
  @ApiResponse({ status: 204, description: 'Comentario eliminado' })
  @ApiResponse({ status: 404, description: 'Comentario no encontrado' })
  @ApiResponse({ status: 401, description: 'No autorizado' })
  async deleteComment(@Param('id') id: string) {
    await this.deleteCommentUseCase.execute(id);
  }
}
