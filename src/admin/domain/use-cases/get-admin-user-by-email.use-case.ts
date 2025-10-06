import { Inject, Injectable } from '@nestjs/common';
import {
  ADMIN_USER_REPOSITORY,
  IAdminUserRepository,
} from '../repositories/admin-user.repository.interface';
import { AdminUser } from '../entities/admin-user.entity';

@Injectable()
export class GetAdminUserByEmailUseCase {
  constructor(
    @Inject(ADMIN_USER_REPOSITORY)
    private readonly adminUserRepository: IAdminUserRepository,
  ) {}

  async execute(email: string): Promise<AdminUser | null> {
    return this.adminUserRepository.findByEmail(email);
  }
}
