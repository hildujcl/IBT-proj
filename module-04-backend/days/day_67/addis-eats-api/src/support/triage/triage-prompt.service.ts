import { Injectable, OnModuleInit, InternalServerErrorException } from '@nestjs/common';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
@Injectable()
export class TriagePromptService implements OnModuleInit {
  private prompt = '';
  onModuleInit(): void {
    try { this.prompt = readFileSync(join(process.cwd(),'prompts','triage.system.md'),'utf8'); }
    catch { throw new InternalServerErrorException('Required triage prompt file could not be loaded.'); }
  }
  getSystemPrompt(): string { return this.prompt; }
}
