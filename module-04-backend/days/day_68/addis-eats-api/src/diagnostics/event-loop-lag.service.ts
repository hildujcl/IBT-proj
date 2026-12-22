import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
@Injectable()
export class EventLoopLagService implements OnModuleInit, OnModuleDestroy {
  private readonly logger=new Logger(EventLoopLagService.name);
  private timer:NodeJS.Timeout | undefined;
  private expected=0;
  onModuleInit():void {
    const interval=10_000; this.expected=Date.now()+interval;
    this.timer=setInterval(()=>{ const now=Date.now(); const lagMs=Math.max(0,now-this.expected); this.logger.log({lagMs,intervalMs:interval},'Event-loop lag sample'); this.expected=now+interval; },interval);
    this.timer.unref();
  }
  onModuleDestroy():void { if(this.timer) clearInterval(this.timer); }
}
