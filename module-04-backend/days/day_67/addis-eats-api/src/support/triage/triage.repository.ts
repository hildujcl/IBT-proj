import { Injectable } from '@nestjs/common';
import type { TriageResultDto } from './triage-result.dto';
export type TriageState = 'QUEUED' | 'CLASSIFIED' | 'FALLBACK';
export interface SupportMessageRecord {
  id: number; message: string; state: TriageState; result?: TriageResultDto; createdAt: string;
}
@Injectable()
export class TriageRepository {
  private readonly records = new Map<number, SupportMessageRecord>();
  private nextId = 1;
  create(message: string): SupportMessageRecord {
    const row: SupportMessageRecord = { id:this.nextId++, message, state:'QUEUED', createdAt:new Date().toISOString() };
    this.records.set(row.id,row); return { ...row };
  }
  update(id:number,state:TriageState,result:TriageResultDto): void {
    const row=this.records.get(id); if(row) this.records.set(id,{...row,state,result});
  }
  find(id:number): SupportMessageRecord | undefined { const row=this.records.get(id); return row ? {...row}:undefined; }
}
