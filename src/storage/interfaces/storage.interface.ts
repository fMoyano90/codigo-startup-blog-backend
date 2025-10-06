export interface UploadedFile {
  originalname: string;
  mimetype: string;
  buffer: Buffer;
  size: number;
}

export interface IStorageService {
  upload(file: UploadedFile, folder: string): Promise<string>;
  delete(fileUrl: string): Promise<void>;
  getUrl(filename: string): string;
}

export const STORAGE_SERVICE = 'STORAGE_SERVICE';
