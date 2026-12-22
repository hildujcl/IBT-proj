export const AI_SERVICE = Symbol('AI_SERVICE');
export interface AiCompletion {
  content: string;
  promptTokens: number;
  completionTokens: number;
  latencyMs: number;
}
export interface AiService {
  classify(systemPrompt: string, customerMessage: string): Promise<AiCompletion>;
}
