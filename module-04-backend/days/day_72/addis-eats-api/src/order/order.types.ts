export type Area = 'Bole' | 'Kazanchis' | 'Piazza' | 'Mexico' | 'Sarbet';

export type OrderStatus =
  'Pending' | 'Confirmed' | 'Preparing' | 'Ready' | 'Delivered' | 'Cancelled';

/** The single source of truth for every permitted order-status transition. */
export const TRANSITIONS = {
  Pending: ['Confirmed', 'Cancelled'],
  Confirmed: ['Preparing', 'Cancelled'],
  Preparing: ['Ready'],
  Ready: ['Delivered'],
  Delivered: [],
  Cancelled: [],
} as const satisfies Record<OrderStatus, readonly OrderStatus[]>;

export function isAllowedStatusTransition(
  from: OrderStatus,
  to: OrderStatus,
): boolean {
  return (TRANSITIONS[from] as readonly OrderStatus[]).includes(to);
}

export interface OrderLine {
  dishId: number;
  dishName: string;
  unitPriceSantim: number;
  quantity: number;
  lineTotalSantim: number;
}

export interface OrderOwner {
  id: string;
  name: string;
  email: string;
}

export interface Order {
  readonly id: number;
  owner: OrderOwner;
  restaurantId: number;
  customerName: string;
  phone: string;
  area: Area;
  status: OrderStatus;
  lines: OrderLine[];
  totalSantim: number;
  deliveryFeeSantim: number;
  grandTotalSantim: number;
}

