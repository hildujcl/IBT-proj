import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FakeAiService } from '../ai/fake-ai.service';
type Case = {message:string;expectedCategory:string};
describe('Day 67 triage score (FakeAiService)',()=>{
  it('reports a score over 80 percent across twenty cases',async()=>{
    const cases=JSON.parse(readFileSync(join(__dirname,'triage.cases.json'),'utf8')) as Case[];
    const fake=new FakeAiService(); let correct=0;
    for(const testCase of cases){
      const result=await fake.classify('Use only the allowed categories.',testCase.message);
      const parsed=JSON.parse(result.content) as {category:string};
      if(parsed.category===testCase.expectedCategory) correct++;
    }
    const score=correct/cases.length*100;
    console.log(`Day 67 fake triage score: ${correct}/${cases.length} = ${score.toFixed(1)}%`);
    expect(cases).toHaveLength(20);
    expect(score).toBeGreaterThan(80);
  });
});
