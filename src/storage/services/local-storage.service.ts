import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs/promises';
import * as path from 'path';
import { randomUUID } from 'crypto';
import { IStorageService, UploadedFile } from '../interfaces/storage.interface';

@Injectable()
export class LocalStorageService implements IStorageService {
  private uploadPath: string;
  private baseUrl: string;

  constructor(private configService: ConfigService) {
    this.uploadPath = path.join(process.cwd(), 'uploads');
    this.baseUrl =
      this.configService.get<string>('BASE_URL') || 'http://localhost:3000';
    void this.ensureUploadDirectory();
  }

  private async ensureUploadDirectory() {
    try {
      await fs.access(this.uploadPath);
    } catch {
      await fs.mkdir(this.uploadPath, { recursive: true });
    }
  }

  async upload(file: UploadedFile, folder: string): Promise<string> {
    // Create folder if it doesn't exist
    const folderPath = path.join(this.uploadPath, folder);
    try {
      await fs.access(folderPath);
    } catch {
      await fs.mkdir(folderPath, { recursive: true });
    }

    // Generate unique filename
    const ext = path.extname(file.originalname);
    const filename = `${randomUUID()}${ext}`;
    const filePath = path.join(folderPath, filename);

    // Save file
    await fs.writeFile(filePath, file.buffer);

    // Return public URL
    return `${this.baseUrl}/uploads/${folder}/${filename}`;
  }

  async delete(fileUrl: string): Promise<void> {
    try {
      // Extract path from URL
      const urlPath = new URL(fileUrl).pathname;
      const filePath = path.join(process.cwd(), urlPath);
      await fs.unlink(filePath);
    } catch (error) {
      console.error('Error deleting file:', error);
    }
  }

  getUrl(filename: string): string {
    return `${this.baseUrl}/uploads/${filename}`;
  }
}
