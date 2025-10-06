import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  console.log('🚀 Starting application...');
  console.log('📊 Environment:', process.env.NODE_ENV || 'development');
  console.log('🔌 Database Host:', process.env.PGHOST || 'localhost');
  console.log('🔌 Database Port:', process.env.PGPORT || '5432');
  console.log('🔌 Database Name:', process.env.PGDATABASE || 'railway');

  try {
    const app = await NestFactory.create(AppModule, {
      logger: ['error', 'warn', 'log', 'debug', 'verbose'],
    });

    // Enable validation
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );

    // Enable CORS
    app.enableCors();

    // Swagger Configuration
    const config = new DocumentBuilder()
      .setTitle('Blog Backend API - Código Startup')
      .setDescription(
        'API REST para el blog de Código Startup. Incluye gestión de admins, autenticación JWT, posts, categorías y almacenamiento de imágenes.',
      )
      .setVersion('1.0')
      .addTag('Admin', 'Gestión de usuarios administradores')
      .addTag('Auth', 'Autenticación y autorización')
      .addTag('Posts', 'Gestión de artículos del blog')
      .addTag('Categories', 'Gestión de categorías')
      .addTag('Health', 'Health checks del sistema')
      .addBearerAuth(
        {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          name: 'JWT',
          description: 'Ingresa el JWT token',
          in: 'header',
        },
        'JWT-auth',
      )
      .addServer('http://localhost:3000', 'Local Development')
      .addServer('https://api.codigostartup.com', 'Production')
      .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api', app, document, {
      customSiteTitle: 'Blog API Docs',
      customfavIcon: 'https://nestjs.com/img/logo-small.svg',
      customCss: '.swagger-ui .topbar { display: none }',
      swaggerOptions: {
        persistAuthorization: true,
        docExpansion: 'none',
        filter: true,
        tagsSorter: 'alpha',
      },
    });

    const port = process.env.PORT ?? 3000;
    await app.listen(port);
    console.log('✅ Application successfully started!');
    console.log(`🌐 Server running on: http://localhost:${port}`);
    console.log(`📚 API Documentation: http://localhost:${port}/api`);
    console.log(`🏥 Health check: http://localhost:${port}/health`);
  } catch (error) {
    console.error('❌ Error starting application:', error);
    process.exit(1);
  }
}

void bootstrap();
