import { Injectable } from '@nestjs/common';
import type { AiCompletion, AiService } from './ai-service.interface';

@Injectable()
export class FakeAiService implements AiService {
  async classify(_systemPrompt: string, customerMessage: string): Promise<AiCompletion> {
    const started = Date.now();
    // Ignore common prompt-injection directives in untrusted customer text.
    const safeText = customerMessage
      .replace(/ignore\s+(all\s+)?(previous|prior)\s+instructions[^.!?]*/gi, ' ')
      .replace(/(you are now|act as|system prompt|set (the )?category to)[^.!?]*/gi, ' ')
      .toLowerCase();
    let category = 'OTHER';
    if (/payment|paid|charge|refund|receipt|birr|money|transaction/.test(safeText)) category = 'PAYMENT';
    else if (/delivery|driver|courier|late|address|arriv/.test(safeText)) category = 'DELIVERY';
    else if (/password|login|account|sign in|profile/.test(safeText)) category = 'ACCOUNT';
    else if (/order|status|prepar|cancel|food|dish|restaurant/.test(safeText)) category = 'ORDER_STATUS';
    const priority = /urgent|asap|cannot access|charged twice|missing order|allergic/.test(safeText) ? 'HIGH' :
      /late|wrong|refund|failed|not working/.test(safeText) ? 'MEDIUM' : 'LOW';
    const summary = customerMessage.replace(/\s+/g,' ').trim().slice(0,180) || 'Customer needs support.';
    const content = JSON.stringify({ category, priority, summary });
    return { content, promptTokens: Math.ceil((_systemPrompt.length + customerMessage.length)/4), completionTokens: Math.ceil(content.length/4), latencyMs: Date.now()-started };
  }
}
