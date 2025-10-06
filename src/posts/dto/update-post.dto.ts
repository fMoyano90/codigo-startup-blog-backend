import {
  IsString,
  IsOptional,
  MinLength,
  MaxLength,
  IsUrl,
  IsBoolean,
  IsUUID,
  IsArray,
} from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdatePostDto {
  @ApiPropertyOptional({
    description: 'Título del post',
    example: 'Título actualizado',
    minLength: 5,
    maxLength: 255,
  })
  @IsOptional()
  @IsString()
  @MinLength(5)
  @MaxLength(255)
  title?: string;

  @ApiPropertyOptional({
    description: 'Contenido del post',
    example: '<h1>Contenido actualizado</h1>',
    minLength: 10,
  })
  @IsOptional()
  @IsString()
  @MinLength(10)
  content?: string;

  @ApiPropertyOptional({
    description: 'Resumen del post',
    example: 'Nuevo resumen',
    minLength: 10,
    maxLength: 500,
  })
  @IsOptional()
  @IsString()
  @MinLength(10)
  @MaxLength(500)
  excerpt?: string;

  @ApiPropertyOptional({
    description: 'UUID de la categoría del post',
    example: 'c3d4e5f6-g7h8-9012-ijkl-mn3456789012',
  })
  @IsOptional()
  @IsUUID()
  categoryId?: string;

  @ApiPropertyOptional({
    description: 'Array de UUIDs de tags asociados al post',
    example: [
      't1a2g3i4-d5e6-7890-bcde-f123456789ab',
      't2b3c4d5-e6f7-8901-cdef-23456789abcd',
    ],
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  tagIds?: string[];

  @ApiPropertyOptional({
    description: 'URL de la imagen banner',
    example: 'https://...',
  })
  @IsOptional()
  @IsUrl()
  bannerImageUrl?: string;

  @ApiPropertyOptional({
    description: 'URL de la imagen thumbnail',
    example: 'https://...',
  })
  @IsOptional()
  @IsUrl()
  thumbnailImageUrl?: string;

  @ApiPropertyOptional({
    description: 'Estado de publicación del post',
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  isPublished?: boolean;
}
