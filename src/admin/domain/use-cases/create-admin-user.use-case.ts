import { Inject, Injectable } from '@nestjs/common';
import {
  ADMIN_USER_REPOSITORY,
  IAdminUserRepository,
} from '../repositories/admin-user.repository.interface';
import { AdminUser } from '../entities/admin-user.entity';
import * as bcrypt from 'bcrypt';

@Injectable()
export class CreateAdminUserUseCase {
  constructor(
    @Inject(ADMIN_USER_REPOSITORY)
    private readonly adminUserRepository: IAdminUserRepository,
  ) {}

  async execute(
    email: string,
    password: string,
    name: string,
    avatarUrl?: string,
  ): Promise<AdminUser> {
    // Check if user already exists
    const existingUser = await this.adminUserRepository.findByEmail(email);
    if (existingUser) {
      throw new Error('Admin user with this email already exists');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create admin user
    const adminUser = await this.adminUserRepository.create({
      email,
      password: hashedPassword,
      name,
      avatarUrl,
      isActive: true,
    });

    return adminUser;
  }
}
