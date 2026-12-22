import { getQueueToken } from '@nestjs/bullmq';
import { Test } from '@nestjs/testing';
import type { Queue } from 'bullmq';
import { OrderStatusQueueListener } from './order-status-queue.listener';
import type { OrderStatusChangedEvent } from './order-status-queue.listener';

describe('OrderStatusQueueListener', () => {
  let listener: OrderStatusQueueListener;
  let queue: jest.Mocked<Pick<Queue, 'add'>>;

  beforeEach(async () => {
    queue = { add: jest.fn().mockResolvedValue({ id: 'job-1' }) };
    const moduleRef = await Test.createTestingModule({
      providers: [
        OrderStatusQueueListener,
        { provide: getQueueToken('notifications'), useValue: queue },
      ],
    }).compile();
    listener = moduleRef.get(OrderStatusQueueListener);
  });

  it('enqueues the order confirmation outside OrderService', async () => {
    const order = {
      id: 23,
      owner: { id: 'customer-5', name: 'Customer', email: 'customer@example.test' },
      restaurantId: 8,
      customerName: 'Customer',
      phone: '',
      area: 'Bole' as const,
      status: 'Pending' as const,
      lines: [],
      totalSantim: 0,
      deliveryFeeSantim: 0,
      grandTotalSantim: 0,
    };

    await listener.enqueueOrderConfirmation({
      order,
      restaurantName: 'Test Restaurant',
      requestId: 'req-order-23',
    });

    expect(queue.add).toHaveBeenCalledWith(
      'order.confirmation',
      { order, restaurantName: 'Test Restaurant', requestId: 'req-order-23' },
      expect.objectContaining({ jobId: 'order-confirmation-23', attempts: 5 }),
    );
  });

  it('enqueues one idempotent job for an order status event', async () => {
    const event: OrderStatusChangedEvent = {
      orderId: 17,
      restaurantId: 4,
      ownerId: 'customer-2',
      status: 'Preparing',
      order: {
        id: 17,
        owner: { id: 'customer-2', name: 'Test Customer', email: 'test@example.test' },
        restaurantId: 4,
        customerName: 'Test Customer',
        phone: '',
        area: 'Bole',
        status: 'Preparing',
        lines: [],
        totalSantim: 0,
        deliveryFeeSantim: 0,
        grandTotalSantim: 0,
      },
      requestId: 'req-test-17',
    };

    await listener.enqueueStatusChanged(event);

    expect(queue.add).toHaveBeenCalledTimes(1);
    expect(queue.add).toHaveBeenCalledWith(
      'order.status.changed',
      {
        orderId: 17,
        restaurantId: 4,
        ownerId: 'customer-2',
        status: 'Preparing',
        requestId: 'req-test-17',
      },
      expect.objectContaining({
        jobId: 'order-status-17-Preparing',
        attempts: 5,
      }),
    );
  });
});
