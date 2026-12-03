export const MAILER_SERVICE = Symbol('MAILER_SERVICE');

export interface MailMessage {
  to: string;
  subject: string;
  html: string;
  text: string;
  idempotencyKey: string;
}

export interface MailerService {
  send(message: MailMessage): Promise<void>;
}
