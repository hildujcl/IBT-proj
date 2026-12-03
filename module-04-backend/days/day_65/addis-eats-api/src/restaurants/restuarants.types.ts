export interface Restaurant {
  readonly id: number;
  name: string;
  address: string;
  phone?: string;
  isActive: boolean;
  imageKey?: string;
  thumbnailKey?: string;
}
