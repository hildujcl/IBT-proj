import { Injectable, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Cron } from '@nestjs/schedule';
import type { Queue } from 'bullmq';
@Injectable()
export class NotificationsScheduler {
  private readonly logger = new Logger(NotificationsScheduler.name);
  constructor(@InjectQueue('notifications') private readonly queue:Queue) {}
  @Cron('0 0 * * 0',{timeZone:'Africa/Addis_Ababa'})
  async enqueueWeeklyOrphanSweep(): Promise<void> {
    const date = new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Addis_Ababa',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
    await this.queue.add('sweep-orphans',{scheduledDate:date},{jobId:`sweep-orphans-${date}`,attempts:5,backoff:{type:'exponential',delay:1000},removeOnComplete:true,removeOnFail:false});
    this.logger.log({scheduledDate:date,timeZone:'Africa/Addis_Ababa'},'Weekly orphan sweep enqueued');
  }
}
