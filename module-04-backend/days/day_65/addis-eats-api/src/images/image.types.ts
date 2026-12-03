export interface ImageUploadFile {
  readonly buffer: Buffer;
  readonly mimetype: string;
  readonly size: number;
}

export interface ImageVariants {
  readonly imageKey: string;
  readonly thumbnailKey: string;
}

export interface DetectedImageType {
  readonly mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  readonly extension: 'jpg' | 'png' | 'webp';
}
