import { Module } from '@nestjs/common';
import { ImageUploadService } from './image-upload.service';
import { StorageModule } from './storage/storage.module';

@Module({
  imports: [StorageModule],
  providers: [ImageUploadService],
  exports: [ImageUploadService],
})
export class ImagesModule {}
