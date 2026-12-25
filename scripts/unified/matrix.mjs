// A narrow factorial experiment has many policies and few games. Keep
// one dispatcher process per view (its loader is installed once); the
// normal panel worker still forks a fresh student for every trial. The
// parent replays each trajectory without that loader or any student.
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {once} from 'node:events';
import {worker,environment,inputs,inspect,pathFor,select} from './panel.mjs';
import {matchSet,save,read,totals,sum} from './harness.mjs';

const file=fileURLToPath(import.meta.url);
function list(input,kind){
  const values=input.split(',');
  assert.equal(values.length,new Set(values).size);
  assert(values.every(x=>kind.test(x)));
  return values;
}
const root=(prefix,name,view)=>prefix+'-'+name+'-'+view;
export async function measure(prefix,names,codes,view,base){
  for(const name of names){
    const folder=root(prefix,name,view),policy='counted-'+name;
    const manifest={...base,policy,view};
    const start=Date.now();
    await worker(folder,manifest,codes,false);
    const rows=matchSet(codes.map(c=>inspect(read(pathFor(folder,policy,view,c)),manifest)),codes);
    const summary={...totals(rows),pilotCpuMs:Math.round(sum(rows,x=>x.cpuUs)/1000),
      peakKiB:Math.max(...rows.map(r=>r.peakKiB))};
    save(join(folder,view,policy,'panel.json.gz'),{manifest,summary,rows,workers:1,elapsedMs:Date.now()-start});
  }
}
export async function matrix(prefix,policies,cohort,views,parallel=1){
  environment();
  const base=inputs(),queue=list(views,/^[a-z]+$/);
  const names=list(policies,/^factored[a-z]+$/);
  assert(Number.isSafeInteger(parallel)&&parallel>0&&parallel<=8);
  const {validate}=await import('./replay.mjs');
  const proofs=[];
  // Native dispatchers in one process share the Python bridge and
  // module loader. Parallel execution is confined to isolated workers.
  let lastReplay=Promise.resolve();
  async function job(){
    while(queue.length){
      const view=queue.shift();
      const child=spawn(process.execPath,[file,'--measure',prefix,policies,cohort,view,JSON.stringify(base)],{stdio:'inherit',windowsHide:true});
      const [code]=await once(child,'exit');
      assert.equal(code,0);
      for(const name of names){
        const folder=join(root(prefix,name,view),view,'counted-'+name);
        const {manifest,rows,summary}=read(join(folder,'panel.json.gz'));
        assert.deepEqual(manifest,{...base,view,policy:'counted-'+name});
        matchSet(rows,select(cohort));
        lastReplay=lastReplay.then(()=>validate(rows));
        const proof=await lastReplay;
        assert.equal(proof.executed,summary.gestures);
        assert.equal(proof.records,rows.length);
        save(join(folder,'checked.json.gz'),proof);
        proofs.push({view,name,count:proof.records,steps:proof.executed});
        console.log('verified',view,name,summary.won,proof.executed);
      }
    }
  }
  await Promise.all(Array.from({length:parallel},job));
  assert.equal(inputs().fingerprint,base.fingerprint,'Edited during trial');
  return proofs;
}
if(process.argv[1]===file){
  const [action,a,b,c,d,e]=process.argv.slice(2);
  if(action==='--measure')await measure(a,list(b,/^factored[a-z]+$/),select(c),d,JSON.parse(e));
  else {
    assert(action&&a&&b&&c,'matrix.mjs prefix policies codes views [parallel]');
    const records=await matrix(action,a,b,c,Number(d??1));
    console.log('completed',records.length,sum(records,x=>x.steps));
  }
}
