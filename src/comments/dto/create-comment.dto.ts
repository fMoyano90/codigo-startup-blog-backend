import {
  IsString,
  IsNotEmpty,
  IsEmail,
  MinLength,
  MaxLength,
  IsOptional,
  IsUUID,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateCommentDto {
  @ApiProperty({
    description: 'UUID del post al que pertenece el comentario',
    example: 'p1o2s3t4-i5d6-7890-abcd-ef1234567890',
  })
  @IsUUID()
  @IsNotEmpty()
  postId: string;

  @ApiProperty({
    description: 'Nombre del autor del comentario',
    example: 'Juan Pérez',
    minLength: 2,
    maxLength: 100,
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  @MaxLength(100)
  authorName: string;

  @ApiProperty({
    description: 'Email del autor del comentario',
    example: 'juan.perez@example.com',
  })
  @IsEmail()
  @IsNotEmpty()
  authorEmail: string;

  @ApiProperty({
    description: 'Contenido del comentario',
    example: 'Excelente artículo, muy informativo!',
    minLength: 3,
    maxLength: 1000,
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(1000)
  content: string;

  @ApiPropertyOptional({
    description: 'UUID del comentario padre (para respuestas anidadas)',
    example: 'c1o2m3m4-e5n6-7890-bcde-f123456789ab',
  })
  @IsOptional()
  @IsUUID()
  parentCommentId?: string;
}
