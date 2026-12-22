import { Inject, Injectable } from '@nestjs/common';
import { appConfig } from '../config/configuration';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import type { Order } from '../order/order.types';
import { formatEtb } from '../common/utils/format-etb';
import { MAILER_SERVICE } from './interfaces/mailer.interface';
import type { MailerService, MailMessage } from './interfaces/mailer.interface';

interface TemplateValues {
  customerName: string;
  restaurantName: string;
  orderId: string;
  status: string;
  area: string;
  itemsHtml: string;
  itemsText: string;
  subtotal: string;
  deliveryFee: string;
  grandTotal: string;
  orderUrl: string;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function renderTemplate(template: string, values: TemplateValues): string {
  return template.replace(/\{\{([a-zA-Z0-9]+)\}\}/g, (_match, key: string) => {
    return values[key as keyof TemplateValues] ?? '';
  });
}

@Injectable()
export class NotificationsService {
  private readonly sentKeys = new Set<string>();
  private readonly inFlight = new Map<string, Promise<void>>();

  constructor(
    @Inject(MAILER_SERVICE)
    private readonly mailer: MailerService,
  ) {}

  async orderPlaced(order: Order, restaurantName: string): Promise<void> {
    const idempotencyKey = `order-confirmed:${order.id}`;

    if (this.sentKeys.has(idempotencyKey)) return;

    const existingSend = this.inFlight.get(idempotencyKey);
    if (existingSend) {
      await existingSend;
      return;
    }

    const sendPromise = this.composeAndSend(
      order,
      restaurantName,
      idempotencyKey,
    )
      .then(() => {
        this.sentKeys.add(idempotencyKey);
      })
      .finally(() => {
        this.inFlight.delete(idempotencyKey);
      });

    this.inFlight.set(idempotencyKey, sendPromise);
    await sendPromise;
  }

  private async composeAndSend(
    order: Order,
    restaurantName: string,
    idempotencyKey: string,
  ): Promise<void> {
    const itemsHtml = order.lines
      .map(
        (line) =>
          `<li>${escapeHtml(line.dishName)} × ${line.quantity} — ${formatEtb(line.lineTotalSantim)}</li>`,
      )
      .join('\n');

    const itemsText = order.lines
      .map(
        (line) =>
          `- ${line.dishName} × ${line.quantity} — ${formatEtb(line.lineTotalSantim)}`,
      )
      .join('\n');

    const appBaseUrl = appConfig.appBaseUrl
      .trim()
      .replace(/\/$/, '');
    const orderUrl = `${appBaseUrl}/orders/${order.id}`;

    const values: TemplateValues = {
      customerName: order.owner.name,
      restaurantName,
      orderId: String(order.id),
      status: order.status,
      area: order.area,
      itemsHtml,
      itemsText,
      subtotal: formatEtb(order.totalSantim),
      deliveryFee: formatEtb(order.deliveryFeeSantim),
      grandTotal: formatEtb(order.grandTotalSantim),
      orderUrl,
    };

    const templateDirectory = join(__dirname, 'templates');
    const [htmlTemplate, textTemplate] = await Promise.all([
      readFile(join(templateDirectory, 'order-confirmed.html'), 'utf8'),
      readFile(join(templateDirectory, 'order-confirmed.txt'), 'utf8'),
    ]);

    const message: MailMessage = {
      to: order.owner.email,
      subject: `Order confirmed · ${restaurantName} · ${formatEtb(order.grandTotalSantim)}`,
      html: renderTemplate(htmlTemplate, values),
      text: renderTemplate(textTemplate, values),
      idempotencyKey,
    };

    await this.mailer.send(message);
  }
}
