import { Module } from '@nestjs/common';
import { DiagnosticsController } from './diagnostics.controller';
import { WorkerDemoService } from './worker-demo.service';
import { EventLoopLagService } from './event-loop-lag.service';
@Module({controllers:[DiagnosticsController],providers:[WorkerDemoService,EventLoopLagService]})
export class DiagnosticsModule {}
