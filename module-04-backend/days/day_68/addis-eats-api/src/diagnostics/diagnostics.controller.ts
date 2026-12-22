import { Controller, Get } from '@nestjs/common';
import { WorkerDemoService } from './worker-demo.service';
@Controller('system/lag-test')
export class DiagnosticsController {
  constructor(private readonly worker:WorkerDemoService) {}
  @Get('blocking') blocking():{mode:string;elapsedMs:number} {
    const started=Date.now(); const until=started+750; let value=0;
    while(Date.now()<until) value += Math.sqrt((value%10000)+1);
    return {mode:'main-thread-blocking',elapsedMs:Date.now()-started};
  }
  @Get('worker') async workerThread():Promise<{mode:string;result:number}> {
    const result=await this.worker.runCpuTask(); return {mode:'worker-thread',result};
  }
}
