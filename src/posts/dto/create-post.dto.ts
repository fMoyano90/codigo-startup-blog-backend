import {
  IsString,
  IsNotEmpty,
  MinLength,
  MaxLength,
  IsOptional,
  IsUrl,
  IsUUID,
  IsArray,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreatePostDto {
  @ApiProperty({
    description: 'Título del post',
    example: 'Introducción a NestJS',
    minLength: 5,
    maxLength: 255,
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(5)
  @MaxLength(255)
  title: string;

  @ApiProperty({
    description: 'Contenido completo del post (HTML/Markdown)',
    example: '<h1>Introducción</h1><p>NestJS es un framework...</p>',
    minLength: 10,
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(10)
  content: string;

  @ApiProperty({
    description: 'Resumen o extracto del post',
    example: 'Descubre NestJS, el framework backend moderno',
    minLength: 10,
    maxLength: 500,
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(10)
  @MaxLength(500)
  excerpt: string;

  @ApiProperty({
    description: 'UUID del administrador autor del post',
    example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
  })
  @IsUUID()
  @IsNotEmpty()
  authorId: string;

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
    description: 'URL de la imagen banner (rectangular)',
    example:
      'https://climadigitalstorage.blob.core.windows.net/climadigital/posts/banners/uuid.jpg',
  })
  @IsOptional()
  @IsUrl()
  bannerImageUrl?: string;

  @ApiPropertyOptional({
    description: 'URL de la imagen thumbnail (cuadrada)',
    example:
      'https://climadigitalstorage.blob.core.windows.net/climadigital/posts/thumbnails/uuid.jpg',
  })
  @IsOptional()
  @IsUrl()
  thumbnailImageUrl?: string;
}
