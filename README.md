# Blog Backend - Código Startup

Backend para el blog de Código Startup construido con NestJS siguiendo Clean Architecture.

## Características

- ✅ **Clean Architecture**: Separación clara de responsabilidades en capas (Domain, Infrastructure, Presentation)
- ✅ **PostgreSQL**: Base de datos relacional con TypeORM
- ✅ **Autenticación JWT**: Sistema de autenticación seguro para administradores
- ✅ **Blog Posts**: CRUD completo de artículos con imágenes (banner y thumbnail)
- ✅ **Categorías**: Sistema de categorización de posts (relación 1:N)
- ✅ **Tags/Etiquetas**: Sistema de etiquetado múltiple (relación N:M)
- ✅ **Comentarios**: Sistema de comentarios con moderación y respuestas anidadas
- ✅ **Búsqueda Full-Text**: Búsqueda avanzada con PostgreSQL full-text search
- ✅ **Filtros Avanzados**: Filtrado por categoría, autor, fecha y estado de publicación
- ✅ **Azure Blob Storage**: Almacenamiento de imágenes en la nube
- ✅ **Paginación**: Listado con paginación configurable en todos los endpoints
- ✅ **Validación**: Validación de datos con class-validator
- ✅ **Swagger/OpenAPI**: Documentación interactiva de todos los endpoints
- ✅ **TypeScript**: Tipado estático para mayor seguridad

## Arquitectura

```
src/
├── admin/                      # Módulo de administración
│   ├── domain/                # Capa de dominio
│   │   ├── entities/          # Entidades de dominio
│   │   ├── repositories/      # Interfaces de repositorios
│   │   └── use-cases/         # Casos de uso
│   ├── infrastructure/        # Capa de infraestructura
│   │   └── persistence/       # Implementación de repositorios
│   ├── dto/                   # Data Transfer Objects
│   ├── admin.controller.ts    # Controlador
│   └── admin.module.ts        # Módulo
├── auth/                      # Módulo de autenticación
│   ├── dto/                   # Data Transfer Objects
│   ├── guards/                # Guards de autenticación
│   ├── strategies/            # Estrategias de Passport
│   ├── auth.controller.ts     # Controlador
│   ├── auth.module.ts         # Módulo
│   └── auth.service.ts        # Servicio
├── posts/                     # Módulo de posts del blog
│   ├── domain/                # Capa de dominio
│   │   ├── entities/          # Entidad Post
│   │   ├── repositories/      # Interface IPostRepository
│   │   └── use-cases/         # Casos de uso CRUD + Search
│   ├── infrastructure/        # Capa de infraestructura
│   │   └── persistence/       # TypeORM Post Repository
│   ├── dto/                   # DTOs de validación
│   ├── utils/                 # Utilidades (generación de slug)
│   ├── posts.controller.ts    # Controlador
│   └── posts.module.ts        # Módulo
├── categories/                # Módulo de categorías
│   ├── domain/                # Entidades, repos, use cases
│   ├── infrastructure/        # TypeORM CategoryRepository
│   ├── dto/                   # DTOs de validación
│   └── categories.controller.ts
├── tags/                      # Módulo de tags/etiquetas
│   ├── domain/                # Entidades, repos, use cases
│   ├── infrastructure/        # TypeORM TagRepository
│   ├── dto/                   # DTOs de validación
│   └── tags.controller.ts
├── comments/                  # Módulo de comentarios
│   ├── domain/                # Entidades, repos, use cases
│   ├── infrastructure/        # TypeORM CommentRepository
│   ├── dto/                   # DTOs de validación
│   └── comments.controller.ts
├── storage/                   # Módulo de almacenamiento
│   ├── interfaces/            # Interfaces de storage
│   ├── services/              # Azure Blob Storage
│   └── storage.module.ts      # Módulo
├── config/                    # Configuración
│   ├── database.config.ts     # Configuración de base de datos
│   └── jwt.config.ts          # Configuración de JWT
└── main.ts                    # Punto de entrada + Swagger setup
```

## Configuración

### 1. Instalar dependencias

```bash
npm install
```

### 2. Configurar variables de entorno

Copia el archivo `.env.example` a `.env` y configura las variables:

```bash
cp .env.example .env
```

Actualiza el archivo `.env` con tus credenciales de Railway PostgreSQL:

```env
DATABASE_URL="postgresql://postgres:pmTiyYPYtjTOEBCohXhNLilPkJGKlBZr@railway.private.domain:5432/railway"
PGDATABASE="railway"
PGUSER="postgres"
PGPASSWORD="pmTiyYPYtjTOEBCohXhNLilPkJGKlBZr"
PGHOST="railway.private.domain"
PGPORT="5432"

PORT=3000
NODE_ENV=development

JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRATION=7d
```

### 3. Ejecutar la aplicación

```bash
# Desarrollo
npm run start:dev

# Producción
npm run build
npm run start:prod
```

## API Endpoints

### Autenticación

#### Login
```http
POST /auth/login
Content-Type: application/json

{
  "email": "admin@example.com",
  "password": "password123"
}
```

**Respuesta:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "uuid",
    "email": "admin@example.com",
    "name": "Admin User"
  }
}
```

### Administración

#### Crear usuario administrador
```http
POST /admin/users
Content-Type: application/json

{
  "email": "admin@example.com",
  "password": "password123",
  "name": "Admin User"
}
```

**Respuesta:**
```json
{
  "id": "uuid",
  "email": "admin@example.com",
  "name": "Admin User",
  "isActive": true,
  "createdAt": "2025-10-02T00:00:00.000Z",
  "updatedAt": "2025-10-02T00:00:00.000Z"
}
```

#### Obtener usuario por ID
```http
GET /admin/users/:id
Authorization: Bearer {access_token}
```

**Respuesta:**
```json
{
  "id": "uuid",
  "email": "admin@example.com",
  "name": "Admin User",
  "isActive": true,
  "createdAt": "2025-10-02T00:00:00.000Z",
  "updatedAt": "2025-10-02T00:00:00.000Z"
}
```

## Base de datos

La aplicación se conecta automáticamente a PostgreSQL usando las variables de entorno configuradas.

### Sincronización automática

En modo desarrollo (`NODE_ENV=development`), TypeORM sincroniza automáticamente el esquema de la base de datos. Las tablas se crean automáticamente al iniciar la aplicación.

### Tabla: admin_users

```sql
CREATE TABLE admin_users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  name VARCHAR(255) NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## Clean Architecture

### Capas

1. **Domain Layer** (Capa de Dominio)
   - Entidades: Objetos de negocio puros
   - Interfaces de repositorios: Contratos para acceso a datos
   - Use Cases: Lógica de negocio

2. **Infrastructure Layer** (Capa de Infraestructura)
   - Implementación de repositorios con TypeORM
   - Entidades de base de datos
   - Configuración de servicios externos

3. **Presentation Layer** (Capa de Presentación)
   - Controladores
   - DTOs
   - Guards y Middlewares

### Principios

- **Dependency Inversion**: Las capas superiores no dependen de las inferiores
- **Single Responsibility**: Cada clase tiene una única responsabilidad
- **Interface Segregation**: Interfaces específicas en lugar de genéricas
- **Testability**: Código fácilmente testeable gracias a la inyección de dependencias

## Seguridad

- ✅ Contraseñas hasheadas con bcrypt (10 rounds)
- ✅ JWT para autenticación stateless
- ✅ Guards para proteger endpoints
- ✅ Validación de datos de entrada
- ✅ CORS habilitado
- ✅ SSL en producción

## Scripts disponibles

```bash
# Desarrollo
npm run start:dev      # Inicia el servidor en modo watch

# Producción
npm run build          # Compila el proyecto
npm run start:prod     # Inicia el servidor en producción

# Testing
npm run test           # Ejecuta tests unitarios
npm run test:e2e       # Ejecuta tests end-to-end
npm run test:cov       # Genera reporte de cobertura

# Linting
npm run lint           # Ejecuta ESLint
npm run format         # Formatea el código con Prettier
```

## Próximos pasos

1. ✅ Crear primer usuario administrador
2. ✅ Obtener token JWT mediante login
3. ✅ Crear módulo de posts/artículos del blog
4. ✅ Implementar CRUD completo de posts
5. ✅ Sistema de upload de imágenes (banner y thumbnail)
6. ✅ Generación automática de slugs
7. ✅ Paginación de posts
8. ✅ Agregar categorías (relación 1:N)
9. ✅ Agregar tags (relación N:M)
10. ✅ Implementar sistema de comentarios con moderación
11. ✅ Implementar búsqueda full-text con filtros avanzados
12. ✅ Implementar filtros por categoría, autor y fecha
13. ✅ Documentar todos los endpoints con Swagger
14. 🔄 Tests unitarios y e2e
15. 🔄 CI/CD con GitHub Actions
16. 🔄 Rate limiting y seguridad avanzada

## Documentación Adicional

### Guías de Implementación
- [Posts API Documentation](./POSTS-API-DOCS.md)
- [Tags Implementation](./TAGS-IMPLEMENTATION.md)
- [Comments Implementation](./COMMENTS-IMPLEMENTATION.md)
- [Full-Text Search](./SEARCH-IMPLEMENTATION.md)
- [Filters Quick Reference](./FILTERS-QUICK-REFERENCE.md) ⭐ NEW

### Configuración y Setup
- [API Endpoints - Admin & Auth](./API-DOCS.md)
- [Avatar Upload Guide](./AVATAR-UPLOAD-GUIDE.md)
- [Railway PostgreSQL Setup](./RAILWAY-SETUP.md)

### Documentación Interactiva
- **Swagger UI**: http://localhost:3000/api - Documentación interactiva de todos los endpoints

## Testing

### Script de prueba completo

```bash
# Probar endpoints de admin y auth
./test-api.sh

# Probar endpoints de posts
./test-posts-api.sh
```

## Soporte

Para preguntas o problemas, contacta al equipo de desarrollo.
# codigo-startup-blog-backend
