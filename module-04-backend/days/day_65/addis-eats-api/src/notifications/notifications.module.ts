import { Module } from '@nestjs/common';

import { MAILER_SERVICE } from './interfaces/mailer.interface';
import { ConsoleMailerService } from './mailers/console-mailer.service';
import { NotificationsService } from './notifications.service';

@Module({
  providers: [
    NotificationsService,
    ConsoleMailerService,
    {
      provide: MAILER_SERVICE,
      useExisting: ConsoleMailerService,
    },
  ],
  exports: [NotificationsService, MAILER_SERVICE],
})
export class NotificationsModule {}
