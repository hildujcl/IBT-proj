import type { Order, OrderStatus } from './order.types';

const statuses: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Preparing',
  'Ready',
  'Delivered',
  'Cancelled',
];

export const seedOrders: Order[] = statuses.map((status, index) => {
  const id = index + 1;
  const firstCustomer = index % 2 === 0;
  const customerName = firstCustomer ? 'Hana' : 'Abel';
  const ownerId = firstCustomer ? 'seed-customer-1' : 'seed-customer-2';
  const restaurantId = index % 2 === 0 ? 1 : 2;
  const dishId = restaurantId === 1 ? 1 : 3;
  const dishName = restaurantId === 1 ? 'Beyaynet' : 'Tibs';
  const unitPriceSantim = restaurantId === 1 ? 18000 : 28000;
  const quantity = index % 2 === 0 ? 1 : 2;
  const lineTotalSantim = unitPriceSantim * quantity;
  const deliveryFeeSantim = 4000;

  return {
    id,
    owner: {
      id: ownerId,
      name: customerName,
      email: firstCustomer ? 'customer.one@example.test' : 'customer.two@example.test',
    },
    restaurantId,
    customerName,
    phone: '',
    area: 'Bole' as const,
    status,
    lines: [{
      dishId,
      dishName,
      unitPriceSantim,
      quantity,
      lineTotalSantim,
    }],
    totalSantim: lineTotalSantim,
    deliveryFeeSantim,
    grandTotalSantim: lineTotalSantim + deliveryFeeSantim,
  };
});
