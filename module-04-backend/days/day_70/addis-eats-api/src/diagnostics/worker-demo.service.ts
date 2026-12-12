import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { Worker } from 'node:worker_threads';
@Injectable()
export class WorkerDemoService {
  runCpuTask():Promise<number> {
    return new Promise((resolve,reject)=>{
      const worker=new Worker(`const {parentPort}=require('node:worker_threads'); const end=Date.now()+750; let n=0; while(Date.now()<end){ n += Math.sqrt((n%10000)+1); } parentPort.postMessage(n);`,{eval:true});
      const timeout=setTimeout(()=>{void worker.terminate(); reject(new ServiceUnavailableException('Worker task timed out.'));},5000);
      worker.once('message',(value:number)=>{clearTimeout(timeout); resolve(value);});
      worker.once('error',(error)=>{clearTimeout(timeout); reject(error);});
      worker.once('exit',(code)=>{if(code!==0){clearTimeout(timeout);reject(new Error(`Worker exited with code ${code}`));}});
    });
  }
}
