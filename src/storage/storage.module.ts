import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AzureBlobStorageService } from './services/azure-blob-storage.service';
import { STORAGE_SERVICE } from './interfaces/storage.interface';

@Module({
  imports: [ConfigModule],
  providers: [
    {
      provide: STORAGE_SERVICE,
      useClass: AzureBlobStorageService,
    },
  ],
  exports: [STORAGE_SERVICE],
})
export class StorageModule {}
