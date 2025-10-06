import { AdminUser } from '../entities/admin-user.entity';

export interface IAdminUserRepository {
  create(adminUser: Partial<AdminUser>): Promise<AdminUser>;
  findById(id: string): Promise<AdminUser | null>;
  findByEmail(email: string): Promise<AdminUser | null>;
  findAll(): Promise<AdminUser[]>;
  update(id: string, adminUser: Partial<AdminUser>): Promise<AdminUser>;
  delete(id: string): Promise<void>;
}

export const ADMIN_USER_REPOSITORY = 'ADMIN_USER_REPOSITORY';
