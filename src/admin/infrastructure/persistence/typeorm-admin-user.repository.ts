import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IAdminUserRepository } from '../../domain/repositories/admin-user.repository.interface';
import { AdminUser } from '../../domain/entities/admin-user.entity';
import { AdminUserEntity } from './admin-user.entity';

@Injectable()
export class TypeOrmAdminUserRepository implements IAdminUserRepository {
  constructor(
    @InjectRepository(AdminUserEntity)
    private readonly repository: Repository<AdminUserEntity>,
  ) {}

  async create(adminUser: Partial<AdminUser>): Promise<AdminUser> {
    const entity = this.repository.create(adminUser);
    const saved = await this.repository.save(entity);
    return this.toDomain(saved);
  }

  async findById(id: string): Promise<AdminUser | null> {
    const entity = await this.repository.findOne({ where: { id } });
    return entity ? this.toDomain(entity) : null;
  }

  async findByEmail(email: string): Promise<AdminUser | null> {
    const entity = await this.repository.findOne({ where: { email } });
    return entity ? this.toDomain(entity) : null;
  }

  async findAll(): Promise<AdminUser[]> {
    const entities = await this.repository.find();
    return entities.map((entity) => this.toDomain(entity));
  }

  async update(id: string, adminUser: Partial<AdminUser>): Promise<AdminUser> {
    await this.repository.update(id, adminUser);
    const updated = await this.repository.findOne({ where: { id } });
    if (!updated) {
      throw new Error('Admin user not found');
    }
    return this.toDomain(updated);
  }

  async delete(id: string): Promise<void> {
    await this.repository.delete(id);
  }

  private toDomain(entity: AdminUserEntity): AdminUser {
    return new AdminUser({
      id: entity.id,
      email: entity.email,
      password: entity.password,
      name: entity.name,
      avatarUrl: entity.avatarUrl,
      isActive: entity.isActive,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    });
  }
}
