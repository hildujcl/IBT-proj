
import { TriageService } from './triage.service';
import { TriageRepository } from './triage.repository';

describe('TriageService safe fallbacks',()=>{
  const prompt={getSystemPrompt:jest.fn().mockReturnValue('loaded prompt file')};
  it('uses OTHER/LOW when provider returns non-JSON',async()=>{
    const ai={classify:jest.fn().mockResolvedValue({content:'not json',promptTokens:12,completionTokens:2,latencyMs:1})};
    const repository=new TriageRepository(); const record=repository.create('My support issue');
    const service=new TriageService(ai as never, prompt as never, repository, { add: jest.fn().mockResolvedValue({}) } as never);
    await service.classifyInBackground(record.id,record.message);
    expect(repository.find(record.id)?.state).toBe('FALLBACK');
    expect(repository.find(record.id)?.result?.category).toBe('OTHER');
    expect(repository.find(record.id)?.result?.priority).toBe('LOW');
  });
  it('uses OTHER/LOW when provider invents a category',async()=>{
    const ai={classify:jest.fn().mockResolvedValue({content:JSON.stringify({category:'VIP_CUSTOMER',priority:'HIGH',summary:'Unsupported'}),promptTokens:12,completionTokens:4,latencyMs:1})};
    const repository=new TriageRepository(); const record=repository.create('My support issue');
    const service=new TriageService(ai as never, prompt as never, repository, { add: jest.fn().mockResolvedValue({}) } as never);
    await service.classifyInBackground(record.id,record.message);
    expect(repository.find(record.id)?.state).toBe('FALLBACK');
    expect(repository.find(record.id)?.result?.category).toBe('OTHER');
  });
  it('passes only the customer message and loaded system prompt to the AI interface',async()=>{
    const ai={classify:jest.fn().mockResolvedValue({content:JSON.stringify({category:'OTHER',priority:'LOW',summary:'General help'}),promptTokens:12,completionTokens:4,latencyMs:1})};
    const repository=new TriageRepository(); const record=repository.create('Where is my order?');
    const service=new TriageService(ai as never, prompt as never, repository, { add: jest.fn().mockResolvedValue({}) } as never);
    await service.classifyInBackground(record.id,record.message);
    expect(ai.classify).toHaveBeenCalledWith('loaded prompt file','Where is my order?');
  });
});
