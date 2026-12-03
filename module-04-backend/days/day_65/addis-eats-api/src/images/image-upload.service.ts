import {
  Injectable,
  Inject,
  PayloadTooLargeException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import sharp from 'sharp';
import type { StorageService } from './storage/storage.service';
import { STORAGE_SERVICE } from './storage/storage.service';
import type {
  DetectedImageType,
  ImageUploadFile,
  ImageVariants,
} from './image.types';

export const MAX_IMAGE_SIZE = 2 * 1024 * 1024;

@Injectable()
export class ImageUploadService {
  constructor(
    @Inject(STORAGE_SERVICE) private readonly storage: StorageService,
  ) {}

  detectImageType(buffer: Buffer): DetectedImageType {
    if (
      buffer.length >= 3 &&
      buffer[0] === 0xff &&
      buffer[1] === 0xd8 &&
      buffer[2] === 0xff
    ) {
      return { mimeType: 'image/jpeg', extension: 'jpg' };
    }

    if (
      buffer.length >= 8 &&
      buffer
        .subarray(0, 8)
        .equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
    ) {
      return { mimeType: 'image/png', extension: 'png' };
    }

    if (
      buffer.length >= 12 &&
      buffer.toString('ascii', 0, 4) === 'RIFF' &&
      buffer.toString('ascii', 8, 12) === 'WEBP'
    ) {
      return { mimeType: 'image/webp', extension: 'webp' };
    }

    throw new UnprocessableEntityException(
      'The uploaded file is not a supported JPEG, PNG, or WebP image.',
    );
  }

  async replaceImage(
    file: ImageUploadFile,
    oldKeys: readonly string[],
    persist: (variants: ImageVariants) => Promise<void> | void,
  ): Promise<ImageVariants> {
    if (file.size > MAX_IMAGE_SIZE || file.buffer.length > MAX_IMAGE_SIZE) {
      throw new PayloadTooLargeException('Image must not exceed 2 MB.');
    }

    const detectedType = this.detectImageType(file.buffer);

    // The incoming MIME type is only a preliminary hint. The buffer signature
    // above is authoritative, so a renamed non-image cannot pass this check.
    if (file.mimetype !== detectedType.mimeType) {
      throw new UnprocessableEntityException(
        'The file content does not match its declared image type.',
      );
    }

    const imageId = randomUUID();
    const imageKey = `images/${imageId}.webp`;
    const thumbnailKey = `images/${imageId}-thumbnail.webp`;

    const imageBuffer = await sharp(file.buffer)
      .rotate()
      .resize(1200, 800, { fit: 'cover' })
      .webp({ quality: 82 })
      .toBuffer();

    const thumbnailBuffer = await sharp(file.buffer)
      .rotate()
      .resize(320, 240, { fit: 'cover' })
      .webp({ quality: 72 })
      .toBuffer();

    const createdKeys: string[] = [];

    try {
      await this.storage.save(imageKey, imageBuffer);
      createdKeys.push(imageKey);
      await this.storage.save(thumbnailKey, thumbnailBuffer);
      createdKeys.push(thumbnailKey);

      await persist({ imageKey, thumbnailKey });
    } catch (error: unknown) {
      await Promise.all(
        createdKeys.map(async (key) => {
          try {
            await this.storage.delete(key);
          } catch {
            // Preserve the original storage/database error.
          }
        }),
      );
      throw error;
    }

    await Promise.all(
      oldKeys
        .filter((key) => key.length > 0 && !createdKeys.includes(key))
        .map((key) => this.storage.delete(key)),
    );

    return { imageKey, thumbnailKey };
  }
}
