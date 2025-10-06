import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminUserEntity } from './infrastructure/persistence/admin-user.entity';
import { TypeOrmAdminUserRepository } from './infrastructure/persistence/typeorm-admin-user.repository';
import { ADMIN_USER_REPOSITORY } from './domain/repositories/admin-user.repository.interface';
import { CreateAdminUserUseCase } from './domain/use-cases/create-admin-user.use-case';
import { GetAdminUserByEmailUseCase } from './domain/use-cases/get-admin-user-by-email.use-case';
import { GetAdminUserByIdUseCase } from './domain/use-cases/get-admin-user-by-id.use-case';
import { AdminController } from './admin.controller';
import { StorageModule } from '../storage/storage.module';

@Module({
  imports: [TypeOrmModule.forFeature([AdminUserEntity]), StorageModule],
  controllers: [AdminController],
  providers: [
    {
      provide: ADMIN_USER_REPOSITORY,
      useClass: TypeOrmAdminUserRepository,
    },
    CreateAdminUserUseCase,
    GetAdminUserByEmailUseCase,
    GetAdminUserByIdUseCase,
  ],
  exports: [
    CreateAdminUserUseCase,
    GetAdminUserByEmailUseCase,
    GetAdminUserByIdUseCase,
  ],
})
export class AdminModule {}
