import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { BlobServiceClient, ContainerClient } from '@azure/storage-blob';
import { randomUUID } from 'crypto';
import { IStorageService, UploadedFile } from '../interfaces/storage.interface';

@Injectable()
export class AzureBlobStorageService implements IStorageService {
  private readonly logger = new Logger(AzureBlobStorageService.name);
  private containerClient: ContainerClient;
  private containerName: string;

  constructor(private configService: ConfigService) {
    const connectionString = this.configService.get<string>(
      'AZURE_STORAGE_CONNECTION_STRING',
    );
    this.containerName =
      this.configService.get<string>('AZURE_CONTAINER_NAME') || 'uploads';

    if (!connectionString) {
      throw new Error('AZURE_STORAGE_CONNECTION_STRING is not defined');
    }

    const blobServiceClient =
      BlobServiceClient.fromConnectionString(connectionString);
    this.containerClient = blobServiceClient.getContainerClient(
      this.containerName,
    );

    void this.ensureContainer();
  }

  private async ensureContainer() {
    try {
      const exists = await this.containerClient.exists();
      if (!exists) {
        await this.containerClient.create({
          access: 'blob', // Public read access for blobs
        });
        this.logger.log(`Container ${this.containerName} created`);
      }
    } catch (error) {
      this.logger.error('Error ensuring container exists:', error);
    }
  }

  async upload(file: UploadedFile, folder: string): Promise<string> {
    try {
      // Generate unique filename
      const ext = file.originalname.split('.').pop() || 'jpg';
      const uniqueId = randomUUID();
      const filename = `${folder}/${uniqueId}.${ext}`;

      // Get block blob client
      const blockBlobClient = this.containerClient.getBlockBlobClient(filename);

      // Upload file
      await blockBlobClient.upload(file.buffer, file.size, {
        blobHTTPHeaders: {
          blobContentType: file.mimetype || 'application/octet-stream',
        },
      });

      this.logger.log(`File uploaded successfully: ${filename}`);

      // Return public URL
      return blockBlobClient.url;
    } catch (error) {
      this.logger.error('Error uploading file to Azure Blob Storage:', error);
      throw new Error('Failed to upload file');
    }
  }

  async delete(fileUrl: string): Promise<void> {
    try {
      // Extract blob name from URL
      const url = new URL(fileUrl);
      const blobName = url.pathname.split('/').slice(2).join('/'); // Remove container name from path

      const blockBlobClient = this.containerClient.getBlockBlobClient(blobName);
      await blockBlobClient.deleteIfExists();

      this.logger.log(`File deleted successfully: ${blobName}`);
    } catch (error) {
      this.logger.error('Error deleting file from Azure Blob Storage:', error);
    }
  }

  getUrl(filename: string): string {
    const blockBlobClient = this.containerClient.getBlockBlobClient(filename);
    return blockBlobClient.url;
  }
}
