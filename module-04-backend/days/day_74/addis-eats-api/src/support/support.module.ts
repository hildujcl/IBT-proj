import { Module } from '@nestjs/common';
import { appConfig } from '../config/configuration';
import { SupportController } from './support.controller';
import { AI_SERVICE } from './ai/ai-service.interface';
import { FakeAiService } from './ai/fake-ai.service';
import { OpenAiCompatibleAiService } from './ai/openai-compatible-ai.service';
import { TriagePromptService } from './triage/triage-prompt.service';
import { TriageRepository } from './triage/triage.repository';
import { TriageService } from './triage/triage.service';

@Module({
  controllers: [SupportController],
  providers: [
    TriageService,
    TriagePromptService,
    TriageRepository,
    FakeAiService,
    OpenAiCompatibleAiService,
    {
      provide: AI_SERVICE,
      useFactory: (fake: FakeAiService, provider: OpenAiCompatibleAiService) =>
        appConfig.aiProvider === 'openai' && Boolean(appConfig.aiApiKey) ? provider : fake,
      inject: [FakeAiService, OpenAiCompatibleAiService],
    },
  ],
  exports: [TriageService],
})
export class SupportModule {}
