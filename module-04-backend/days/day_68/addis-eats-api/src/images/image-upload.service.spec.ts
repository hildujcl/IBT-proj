import { UnprocessableEntityException } from '@nestjs/common';
import sharp from 'sharp';
import { ImageUploadService } from './image-upload.service';
import type { ImageUploadFile } from './image.types';
import type { StorageService } from './storage/storage.service';

describe('ImageUploadService', () => {
  let files: Map<string, Buffer>;
  let storage: jest.Mocked<StorageService>;
  let service: ImageUploadService;
  let validFile: ImageUploadFile;

  beforeEach(async () => {
    files = new Map<string, Buffer>();
    storage = {
      save: jest.fn(async (key: string, contents: Buffer) => {
        files.set(key, contents);
      }),
      delete: jest.fn(async (key: string) => {
        files.delete(key);
      }),
      assertSafePath: jest.fn((key: string) => key),
    };
    service = new ImageUploadService(storage);

    const buffer = await sharp(
      Buffer.from(
        '<svg width="24" height="24"><rect width="24" height="24" fill="purple"/></svg>',
      ),
    )
      .jpeg()
      .toBuffer();

    validFile = {
      buffer,
      mimetype: 'image/jpeg',
      size: buffer.length,
    };
  });

  it('rejects a file whose buffer has no supported image signature', async () => {
    const invalidFile: ImageUploadFile = {
      buffer: Buffer.from('<?php echo "no"; ?>'),
      mimetype: 'image/jpeg',
      size: 20,
    };

    await expect(
      service.replaceImage(invalidFile, [], () => undefined),
    ).rejects.toBeInstanceOf(UnprocessableEntityException);
    expect(storage.save).not.toHaveBeenCalled();
  });

  it('deletes newly stored variants when persistence fails', async () => {
    await expect(
      service.replaceImage(validFile, [], () => {
        throw new Error('simulated database write failure');
      }),
    ).rejects.toThrow('simulated database write failure');

    expect(storage.save).toHaveBeenCalledTimes(2);
    expect(storage.delete).toHaveBeenCalledTimes(2);
    expect(files.size).toBe(0);
  });

  it('deletes the previous pair only after the new pair is persisted', async () => {
    files.set('images/previous.webp', Buffer.from('old-image'));
    files.set('images/previous-thumbnail.webp', Buffer.from('old-thumbnail'));

    await service.replaceImage(
      validFile,
      ['images/previous.webp', 'images/previous-thumbnail.webp'],
      () => undefined,
    );

    expect(files.has('images/previous.webp')).toBe(false);
    expect(files.has('images/previous-thumbnail.webp')).toBe(false);
    expect(files.size).toBe(2);
  });
});
