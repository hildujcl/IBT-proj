import { Injectable } from '@nestjs/common';
import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

import { appLogger } from '../../common/logging/logging.config';
import type { MailerService, MailMessage } from '../interfaces/mailer.interface';

function maskEmail(address: string): string {
  const atIndex = address.lastIndexOf('@');
  if (atIndex <= 0) return '[REDACTED]';

  const localPart = address.slice(0, atIndex);
  const domain = address.slice(atIndex + 1);
  const visible = localPart.length > 2 ? localPart.slice(0, 2) : '*';
  return `${visible}***@${domain}`;
}

@Injectable()
export class ConsoleMailerService implements MailerService {
  async send(message: MailMessage): Promise<void> {
    const outputDirectory = join(process.cwd(), 'tmp', 'mail');
    await mkdir(outputDirectory, { recursive: true });

    // Hash the key so filenames never contain a recipient or raw input value.
    const fileId = createHash('sha256')
      .update(message.idempotencyKey)
      .digest('hex');
    const htmlPath = join(outputDirectory, `${fileId}.html`);
    const textPath = join(outputDirectory, `${fileId}.txt`);

    await Promise.all([
      writeFile(htmlPath, message.html, { encoding: 'utf8', flag: 'w' }),
      writeFile(textPath, message.text, { encoding: 'utf8', flag: 'w' }),
    ]);

    // Never log message.to, the subject, or the message body.
    appLogger.info(
      {
        recipient: maskEmail(message.to),
        htmlFile: htmlPath,
        textFile: textPath,
        idempotencyKey: message.idempotencyKey,
      },
      'Order confirmation prepared by console mailer',
    );
  }
}
