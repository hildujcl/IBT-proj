import type { MailerService, MailMessage } from '../../src/notifications/interfaces/mailer.interface';

/** Test-only mailer that always fails to simulate an external mail outage. */
export class BrokenMailerService implements MailerService {
  async send(_message: MailMessage): Promise<void> {
    throw new Error('Deliberately broken mailer for outage test.');
  }
}
