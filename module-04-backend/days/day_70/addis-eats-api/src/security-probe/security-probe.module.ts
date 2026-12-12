import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { SecurityProbeController } from './security-probe.controller';

@Module({
  imports: [AuthModule],
  controllers: [SecurityProbeController],
})
export class SecurityProbeModule {}
