import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  UseGuards,
  HttpCode,
  HttpStatus,
  UseInterceptors,
  UploadedFile as UploadedFileDecorator,
  Inject,
  BadRequestException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiConsumes,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { CreateAdminUserUseCase } from './domain/use-cases/create-admin-user.use-case';
import { GetAdminUserByIdUseCase } from './domain/use-cases/get-admin-user-by-id.use-case';
import { CreateAdminUserDto } from './dto/create-admin-user.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import {
  IStorageService,
  STORAGE_SERVICE,
  UploadedFile as UploadedFileType,
} from '../storage/interfaces/storage.interface';

@ApiTags('Admin')
@Controller('admin')
export class AdminController {
  constructor(
    private readonly createAdminUserUseCase: CreateAdminUserUseCase,
    private readonly getAdminUserByIdUseCase: GetAdminUserByIdUseCase,
    @Inject(STORAGE_SERVICE)
    private readonly storageService: IStorageService,
  ) {}

  @Post('users')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Crear usuario administrador',
    description:
      'Crea un nuevo usuario administrador con email, contraseña y nombre. La contraseña se hashea automáticamente con bcrypt.',
  })
  @ApiResponse({
    status: 201,
    description: 'Usuario administrador creado exitosamente',
    schema: {
      example: {
        id: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        email: 'admin@example.com',
        name: 'Admin User',
        isActive: true,
        createdAt: '2025-10-02T10:00:00.000Z',
        updatedAt: '2025-10-02T10:00:00.000Z',
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Datos de entrada inválidos',
  })
  @ApiBody({ type: CreateAdminUserDto })
  async createAdminUser(@Body() createAdminUserDto: CreateAdminUserDto) {
    const user = await this.createAdminUserUseCase.execute(
      createAdminUserDto.email,
      createAdminUserDto.password,
      createAdminUserDto.name,
      createAdminUserDto.avatarUrl,
    );

    // Remove password from response
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, ...result } = user;
    return result;
  }

  @Post('upload-avatar')
  @UseInterceptors(FileInterceptor('avatar'))
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Subir avatar de administrador',
    description:
      'Sube una imagen de avatar para un administrador. Acepta JPEG, PNG y WEBP. Tamaño máximo: 5MB.',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        avatar: {
          type: 'string',
          format: 'binary',
          description: 'Archivo de imagen (JPEG, PNG, WEBP, max 5MB)',
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Avatar subido exitosamente',
    schema: {
      example: {
        url: 'https://climadigitalstorage.blob.core.windows.net/climadigital/avatars/uuid.jpg',
        message: 'Avatar uploaded successfully',
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Archivo no válido (tipo o tamaño incorrecto)',
  })
  async uploadAvatar(@UploadedFileDecorator() file: UploadedFileType) {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }

    // Validate file type
    const allowedMimeTypes = [
      'image/jpeg',
      'image/png',
      'image/jpg',
      'image/webp',
    ];
    if (!allowedMimeTypes.includes(file.mimetype)) {
      throw new BadRequestException(
        'Only image files (JPEG, PNG, WEBP) are allowed',
      );
    }

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      throw new BadRequestException('File size cannot exceed 5MB');
    }

    const avatarUrl = await this.storageService.upload(file, 'avatars');

    return {
      url: avatarUrl,
      message: 'Avatar uploaded successfully',
    };
  }

  @Get('users/:id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: 'Obtener administrador por ID',
    description:
      'Obtiene la información de un administrador específico por su UUID. Requiere autenticación JWT.',
  })
  @ApiParam({
    name: 'id',
    description: 'UUID del administrador',
    example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
  })
  @ApiResponse({
    status: 200,
    description: 'Administrador encontrado',
    schema: {
      example: {
        id: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        email: 'admin@example.com',
        name: 'Admin User',
        avatarUrl: 'https://climadigitalstorage.blob.core.windows.net/...',
        isActive: true,
        createdAt: '2025-10-02T10:00:00.000Z',
        updatedAt: '2025-10-02T10:00:00.000Z',
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT faltante o inválido',
  })
  @ApiResponse({
    status: 404,
    description: 'Administrador no encontrado',
  })
  async getAdminUser(@Param('id') id: string) {
    const user = await this.getAdminUserByIdUseCase.execute(id);

    if (!user) {
      return null;
    }

    // Remove password from response
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, ...result } = user;
    return result;
  }
}
