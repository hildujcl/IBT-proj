import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { ApiKeyGuard } from '../common/guards/api-key.guard';
import { SecurityProbeController } from './security-probe.controller';
@Module({ imports:[AuthModule], controllers:[SecurityProbeController], providers:[ApiKeyGuard] })
export class SecurityProbeModule {}
