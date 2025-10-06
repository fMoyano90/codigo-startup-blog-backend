import { Inject, Injectable } from '@nestjs/common';
import {
  ADMIN_USER_REPOSITORY,
  IAdminUserRepository,
} from '../repositories/admin-user.repository.interface';
import { AdminUser } from '../entities/admin-user.entity';

@Injectable()
export class GetAdminUserByIdUseCase {
  constructor(
    @Inject(ADMIN_USER_REPOSITORY)
    private readonly adminUserRepository: IAdminUserRepository,
  ) {}

  async execute(id: string): Promise<AdminUser | null> {
    return this.adminUserRepository.findById(id);
  }
}
