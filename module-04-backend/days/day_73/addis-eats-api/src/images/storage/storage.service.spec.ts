import { LocalStorageService } from './storage.service';

describe('LocalStorageService', () => {
  const storage = new LocalStorageService();

  it('rejects path traversal outside the uploads directory', () => {
    expect(() => storage.assertSafePath('../outside.txt')).toThrow(
      'Storage path escape detected.',
    );
  });

  it('accepts a generated relative storage key', () => {
    expect(storage.assertSafePath('images/generated-id.webp')).toContain(
      'uploads',
    );
  });
});
