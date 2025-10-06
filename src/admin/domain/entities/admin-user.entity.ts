export class AdminUser {
  id: string;
  email: string;
  password: string;
  name: string;
  avatarUrl?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;

  constructor(partial: Partial<AdminUser>) {
    Object.assign(this, partial);
  }
}
