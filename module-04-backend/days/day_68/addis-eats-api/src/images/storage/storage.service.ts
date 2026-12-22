import { Injectable } from '@nestjs/common';
import { mkdir, writeFile, unlink } from 'node:fs/promises';
import { dirname, isAbsolute, relative, resolve } from 'node:path';

export const STORAGE_SERVICE = 'STORAGE_SERVICE';

export interface StorageService {
  save(key: string, contents: Buffer): Promise<void>;
  delete(key: string): Promise<void>;
  assertSafePath(key: string): string;
}

@Injectable()
export class LocalStorageService implements StorageService {
  private readonly rootDirectory = resolve(process.cwd(), 'uploads');

  assertSafePath(key: string): string {
    if (!key || key.trim().length === 0 || isAbsolute(key)) {
      throw new Error('Invalid storage key.');
    }

    const targetPath = resolve(this.rootDirectory, key);
    const relativePath = relative(this.rootDirectory, targetPath);

    if (
      relativePath.length === 0 ||
      relativePath.startsWith('..') ||
      isAbsolute(relativePath)
    ) {
      throw new Error('Storage path escape detected.');
    }

    return targetPath;
  }

  async save(key: string, contents: Buffer): Promise<void> {
    const targetPath = this.assertSafePath(key);
    await mkdir(dirname(targetPath), { recursive: true });
    await writeFile(targetPath, contents, { flag: 'wx' });
  }

  async delete(key: string): Promise<void> {
    const targetPath = this.assertSafePath(key);

    try {
      await unlink(targetPath);
    } catch (error: unknown) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 'ENOENT'
      ) {
        return;
      }
      throw error;
    }
  }
}
