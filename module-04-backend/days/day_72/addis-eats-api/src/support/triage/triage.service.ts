import { Inject, Injectable, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import type { Queue } from 'bullmq';
import { AI_SERVICE } from '../ai/ai-service.interface';
import type { AiService } from '../ai/ai-service.interface';
import { validateTriageResult } from './triage-result.dto';
import type { TriageResultDto } from './triage-result.dto';
import { TriagePromptService } from './triage-prompt.service';
import { TriageRepository } from './triage.repository';

@Injectable()
export class TriageService {
  private readonly logger = new Logger(TriageService.name);

  constructor(
    @Inject(AI_SERVICE) private readonly ai: AiService,
    private readonly prompt: TriagePromptService,
    private readonly repository: TriageRepository,
    @InjectQueue('notifications') private readonly notificationsQueue: Queue,
  ) {}

  accept(message: string) {
    return this.repository.create(message);
  }

  find(id: number) {
    return this.repository.find(id);
  }

  async enqueue(id: number, message: string): Promise<void> {
    await this.notificationsQueue.add(
      'support.triage',
      { id, message },
      {
        jobId: `support-triage-${id}`,
        attempts: 5,
        backoff: { type: 'exponential', delay: 1000 },
        removeOnComplete: true,
        removeOnFail: false,
      },
    );
  }

  async classifyInBackground(id: number, message: string): Promise<void> {
    const started = Date.now();
    let promptTokens = 0;
    let completionTokens = 0;

    try {
      const completion = await this.ai.classify(
        this.prompt.getSystemPrompt(),
        message,
      );
      promptTokens = completion.promptTokens;
      completionTokens = completion.completionTokens;

      let parsed: unknown;
      try {
        parsed = JSON.parse(completion.content) as unknown;
      } catch {
        this.repository.update(
          id,
          'FALLBACK',
          this.fallback('Provider returned non-JSON output.'),
        );
        return;
      }

      const result = validateTriageResult(parsed);
      if (!result) {
        this.repository.update(
          id,
          'FALLBACK',
          this.fallback('Provider returned an unsupported classification.'),
        );
        return;
      }

      this.repository.update(id, 'CLASSIFIED', result);
    } catch (error: unknown) {
      this.repository.update(
        id,
        'FALLBACK',
        this.fallback('Classifier unavailable; message queued for manual review.'),
      );
      this.logger.warn(
        { errorName: error instanceof Error ? error.name : 'UnknownError' },
        'Triage provider failed; safe fallback applied',
      );
    } finally {
      this.logger.log(
        { latencyMs: Date.now() - started, promptTokens, completionTokens },
        'Support triage completed',
      );
    }
  }

  private fallback(_reason: string): TriageResultDto {
    return {
      category: 'OTHER',
      priority: 'LOW',
      summary: 'Your message was received and will be reviewed by our support team.',
    };
  }
}
