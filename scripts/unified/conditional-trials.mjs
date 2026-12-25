// Conditional causal diagnostic. All four roles/sites arms earn the
// prefix themselves. Only at the opening under test does the experiment
// replace the two sets of priors. It can never award a panel score.
import {Worker} from 'node:worker_threads';
import {pathToFileURL} from 'node:url';
import {once} from 'node:events';
import {join} from 'node:path';
import {existsSync,readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {dispatcher} from '../hid/native.mjs';
import {trainingPacket} from './panel.mjs';
import {replay} from './replay.mjs';
import {signature,send} from './interventions.mjs';
import {designs} from './cooperation-audit.mjs';
import {read,save,digest,check,evidence,game,sum} from './harness.mjs';
import {neutral,removed} from './teaching-removals.mjs';

const order=designs.lessons.tests.rolesAndSites;
const full=order.at(-1);
const baseline=read(evidence+'U80b-results.json.gz').arms.at(-1);
const cache=new Map();
function source(id){
  if(!cache.has(id)){
    const files=[...baseline.modules[id].map(p=>'src/'+p),'scripts/unified/conditional-student.mjs',
      'scripts/unified/conditional-trials.mjs','scripts/unified/teaching-removals.mjs'];
    cache.set(id,digest(files.map(f=>[f,digest(readFileSync(f,'utf8').replaceAll('\r\n','\n'))])));
  }
  return cache.get(id);
}
export function worklist(rows=baseline.rows){
  return rows.flatMap(t=>t.cost.slice(1).map((_,j)=>({code:t.code,at:j+2})));
}
const path=(dir,t)=>join(dir,t.code+'-'+t.at+'.json.gz');
function board(s,revision,left,feedback=false){
  return {o:{observation_ref:'o'+revision,revision,available_action_refs:s.availableActionIds.map(d=>'ACTION'+d),
    levels_completed:s.levelsCompleted,frame_hash:digest(s.frame),state:s.state},
    rows:s.frame,left,canUndo:!!s.canUndo,canReset:true,inputs:s.availableActionIds.filter(d=>d!==6)
      .map(d=>({action_ref:'ACTION'+d,data:{}})),...feedback&&s.frames?.length>1&&{film:s.frames}};
}
async function episode(ask,ref,at,lessons,p){
  const {seed,code,view,levels,opening}=ref;
  const raw=dispatcher(seed),steps=[],cost=[];
  const packet=neutral(lessons,removed(p));
  const modules=await ask('start',lessons);
  for(const name of modules)assert(baseline.modules[ref.modules].includes(name),name);
  const inputs=digest(packet),fingerprint=source(ref.modules);
  try{
    let s=await raw.send({type:'load',code,level:1}),history,entrance;
    assert.equal(signature(s),opening);
    let elapsed=0;
    for(let l=1;l<=at;l++){
      const [{roles,sites}]=l===at?packet:lessons;
      const report=await ask('boundary',{roles,sites});
      if(l===at){
        history=digest(report);entrance=signature(s);
      }
      let left=game.get(code).budgets[l-1],used=0;
      assert.equal(s.level,l);
      while(left>0){
        const start=performance.now();
        const choice=await ask('decision',board(s,steps.length+1,left));
        elapsed+=performance.now()-start;
        if(!choice)break;
        const {host,action:a}=choice,action=host??Number(a.action_ref.slice(6));
        if(host)assert(host==='reset'||host==='undo'&&s.canUndo);
        else assert(s.state==='NOT_FINISHED'&&s.availableActionIds.includes(action));
        const point=action===6?a.data:undefined;
        const before=s;
        s=await send(raw,{action,point});
        const step={level:l,action,...point&&{point},
          ...!host&&s.frames?.length>1&&{film:digest(s.frames),images:s.frames.length},
          changed:digest(before.frame)!==digest(s.frame),after:signature(s)};
        // The comparison occurs after the real intervention and is
        // never visible to the student. Reject even a single mismatch.
        if(l<at||p===full)assert.deepEqual(step,ref.steps[steps.length]);
        steps.push(step);
        used++;left--;
        const again=performance.now();
        await ask('response',board(s,steps.length+1,left,!host));
        elapsed+=performance.now()-again;
        if(s.levelsCompleted>before.levelsCompleted)break;
      }
      cost.push(used);
      if(l<at||p===full)assert.equal(used,ref.cost[l-1]);
      if(l<at)assert.equal(s.levelsCompleted,l);
    }
    const won=s.levelsCompleted;
    if(won===at&&won!==levels)cost.push(0);
    const run=check({code,levels,seed,view,opening,state:s.state,finished:s.state==='WIN',won,
      steps,cost,policy:'counted-'+p,hash:digest(steps)});
    return {run,at,history,entrance,inputs,fingerprint,elapsed,modules:digest(modules),proof:await replay(run)};
  }finally{raw.close()}
}
export function verify({code,at,runs},ref=baseline.rows.find(t=>t.code===code),live=false){
  assert(ref&&at>1&&at<=ref.cost.length&&Number.isInteger(at));
  assert.equal(runs.length,order.length);
  const n=sum(ref.cost.slice(0,at-1),t=>t);
  for(const [j,{run,proof,history,entrance,fingerprint,modules}] of runs.entries()){
    check(run);
    assert.equal(run.code,ref.code);
    assert.equal(run.policy,'counted-'+order[j]);
    assert([at-1,at].includes(run.won));
    assert.equal(proof.hash,run.hash);
    assert.equal(proof.count,run.steps.length);
    assert.equal(proof.won,run.won);
    assert.equal(proof.reached.length,run.won);
    assert.equal(proof.reached[at-2],n);
    assert.equal(entrance,ref.steps[n-1].after);
    assert.equal(history,runs[0].history);
    assert.equal(modules,runs[0].modules);
    if(live)assert.equal(fingerprint,source(ref.modules));
    assert.equal(fingerprint,runs[0].fingerprint);
    assert.deepEqual(run.steps.slice(0,n),ref.steps.slice(0,n));
  }
  const complete=runs.at(-1).run;
  assert.deepEqual(complete.steps,ref.steps.slice(0,n+ref.cost[at-1]));
  assert.equal(complete.won,Math.min(ref.won,at));
  return runs.map(t=>Number(t.run.won===at));
}
async function exercise(dir,t,ask){
  const file=path(dir,t);
  if(existsSync(file))return verify(read(file),undefined,true);
  const ref=baseline.rows.find(s=>s.code===t.code);
  const packet=await trainingPacket(full,t.code);
  assert.equal(digest(packet),ref.memoryDigest);
  const runs=[];
  for(const p of order)runs.push(await episode(ask,ref,t.at,packet,p));
  const result={...t,runs},wins=verify(result,ref,true);
  save(file,result);
  return wins;
}
export async function execute(dir,list=worklist()){
  const worker=new Worker(new URL('./conditional-student.mjs',import.meta.url),{env:{}});
  try{
    async function ask(op,input){
      const returned=once(worker,'message');
      worker.postMessage({op,input});
      return (await returned)[0];
    }
    for(const t of list){
      const wins=await exercise(dir,t,ask);
      console.log(t.code,t.at,wins.join(''));
    }
  }finally{await worker.terminate()}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [dir,offset='0',total='1',codes]=process.argv.slice(2);
  const list=worklist().filter((t,i)=>codes?codes.split(',').includes(t.code):i%Number(total)===Number(offset));
  await execute(dir,list);
}
