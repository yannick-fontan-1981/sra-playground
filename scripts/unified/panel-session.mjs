// Manual CLI. Each line requests one complete masked evaluation on
// the named detached checkout. New workers load the current examiner
// while the parent retains only the authenticated floor in memory.
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
import {createInterface} from 'node:readline';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';

async function qualify({cwd,tag,policy,n,floor,families,anchor}){
  const {evaluate}=await import('./graduate-test.mjs');
  const session={floor,anchor};
  const result=await evaluate(cwd,'counted-factored'+policy,tag,n,families,session);
  const {totals,baseline,enrolled,examined,source}=result;
  parentPort.postMessage({floor:session.floor,receipt:{tag,source,examined,totals,baseline,enrolled}});
}
export async function panelSession(cwd,tag,n,anchor='U340z'){
  assert(['U340z','U447z'].includes(anchor));
  const lines=createInterface({input:process.stdin,terminal:false});
  let floor=null;
  async function run(policy,name,families=false){
    assert.match(policy,/^[a-z]+$/);assert.match(name,/^U\d+[a-z]+$/);
    const v=await new Promise((resolve,reject)=>{
      const w=new Worker(new URL(import.meta.url),{workerData:{cwd,tag:name,policy,n,floor,families,anchor}});
      let message;
      w.once('message',m=>message=m);
      w.once('exit',code=>code||!message?reject(new Error('No verified result')):resolve(message));
      w.once('error',()=>reject(new Error('No verified result')));
    });
    floor=v.floor;
    console.log(JSON.stringify(v.receipt));
    console.log('verified '+name);
  }
  try{
    await run(anchor==='U447z'?'creditagreement':'partialunits',tag);
    for await(const line of lines){
      const [key,label,flag]=line.trim().split(/\s+/);
      if(key==='end')break;
      if(!key)continue;
      try{await run(key,label,flag==='meter')}
      catch{console.log('incomplete run')}
    }
  }finally{
    floor?.fill(0);lines.close();
  }
}
if(!isMainThread&&workerData?.tag){
  try{await qualify(workerData)}catch{process.exitCode=1}
}else if(isMainThread&&process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [cwd,tag,n,anchor]=process.argv.slice(2);
  try{await panelSession(cwd,tag,Number(n),anchor)}
  catch{console.error('No paired session');process.exitCode=1}
}
