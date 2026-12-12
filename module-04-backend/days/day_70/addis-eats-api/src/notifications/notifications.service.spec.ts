import { NotificationsService } from './notifications.service';
import type { MailerService, MailMessage } from './interfaces/mailer.interface';
import type { Order } from '../order/order.types';

describe('NotificationsService', () => {
  const order: Order = {
    id: 77,
    owner: { id: 'owner-1', name: 'Mimi', email: 'mimi@example.com' },
    restaurantId: 1,
    customerName: 'Mimi',
    phone: '',
    area: 'Bole',
    status: 'Pending',
    lines: [
      {
        dishId: 1,
        dishName: 'Beyaynet',
        unitPriceSantim: 18000,
        quantity: 2,
        lineTotalSantim: 36000,
      },
    ],
    totalSantim: 36000,
    deliveryFeeSantim: 4000,
    grandTotalSantim: 40000,
  };

  it('sends an order confirmation only once for the same order', async () => {
    const send = jest.fn<Promise<void>, [MailMessage]>().mockResolvedValue(undefined);
    const mailer: MailerService = { send };
    const service = new NotificationsService(mailer);

    await service.orderPlaced(order, 'Habesha Kitchen');
    await service.orderPlaced(order, 'Habesha Kitchen');

    expect(send).toHaveBeenCalledTimes(1);
    const message = send.mock.calls[0][0];
    expect(message.to).toBe('mimi@example.com');
    expect(message.subject).toContain('Habesha Kitchen');
    expect(message.subject).toContain('ETB');
    expect(message.idempotencyKey).toBe('order-confirmed:77');
    expect(message.html).toContain('Beyaynet');
    expect(message.text).toContain('Beyaynet');
    expect(message.text).toContain('Bole');
    expect(message.text).toContain('ETB');
    expect(message.html.match(/<a\s/g)).toHaveLength(1);
  });

  it('allows a retry when the mailer fails', async () => {
    const send = jest
      .fn<Promise<void>, [MailMessage]>()
      .mockRejectedValueOnce(new Error('mailer unavailable'))
      .mockResolvedValueOnce(undefined);
    const service = new NotificationsService({ send });

    await expect(service.orderPlaced(order, 'Habesha Kitchen')).rejects.toThrow(
      'mailer unavailable',
    );
    await service.orderPlaced(order, 'Habesha Kitchen');

    expect(send).toHaveBeenCalledTimes(2);
  });
});
