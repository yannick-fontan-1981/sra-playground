// Offline counterfactual recovery. The intervention is an extra ordinary
// command after a useful prefix. The teacher supplies a fixed continuation
// for measurement only. No internal state, saved checkpoint or level jump.
import {join} from 'node:path';
import {existsSync,readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {dispatcher} from '../hid/native.mjs';
import {read,save,digest} from './harness.mjs';

const root='docs/unified/distillation/';
const [cache,output,selection]=process.argv.slice(2);
const {games}=read(root+'sources.json');
const seeds=new Map(read('docs/unified/evidence/U59j-native-runs.json.gz').rows.map(r=>[r.code,r.seed]));
const act=a=>Array.isArray(a)?{type:'action',actionId:6,data:{x:a[0],y:a[1]}}:{type:'action',actionId:a};
const publicGrid=b=>b.frame.flat().map(p=>p.toString(16)).join('');
const sha=s=>createHash('sha256').update(s).digest('hex');
const sig=b=>digest([sha(publicGrid(b)),b.availableActionIds,b.level,b.levelsCompleted,b.state]);
const cell=t=>t.id===6?[t.data.x,t.data.y]:t.id;
function setup(c){
  const raw=gunzipSync(readFileSync(join(cache,c+'.json.gz')));
  assert.equal(sha(raw),games[c].traceSHA256);
  const prior=[];
  for(const t of JSON.parse(raw)){
    const control=t.won?t.steps.map(cell):read(root+'cases/'+c+'.json').probes.find(p=>p.level===t.l&&p.control)?.control;
    assert(control?.length,c+' lacks successful witness');
    if(control.length>1){
      const depth=Math.min(control.length-1,2);
      return {level:t.l,prior,start:t.steps[0].grid,control,depth};
    }
    prior.push(...control);
  }
  throw Error(c+' needs a two-step episode');
}

async function assess(code){
  const {level,prior,start,control,depth}=setup(code);
  const seed=seeds.get(code),e=dispatcher(seed);
  const prefix=control.slice(0,depth),suffix=control.slice(depth);
  const attempts=[];
  let b,events=[];
  async function go(a){
    if(typeof a!=='string')assert(b.availableActionIds.includes(act(a).actionId),code+' unavailable');
    if(a==='undo')assert(b.canUndo);
    b=await e.send(typeof a==='string'?{type:a}:act(a));
    events.push([a,sig(b),b.canUndo]);
  }
  async function open(){
    b=await e.send({type:'load',code,level:1});events=[];
    for(const a of prior)await go(a);
    assert.equal(b.level,level);
    assert.equal(sha(publicGrid(b)),sha(start),code+' entry');
    const opening=sig(b);
    for(const a of prefix)await go(a);
    assert.equal(b.state,'NOT_FINISHED');
    return {opening,before:sig(b),allowed:b.availableActionIds.slice(),history:digest(events)};
  }
  async function finish(xs){
    const start=events.length;
    let denied=false;
    for(const a of xs){
      if(b.levelsCompleted!==level-1||b.level!==level||b.state!=='NOT_FINISHED')break;
      if(!b.availableActionIds.includes(act(a).actionId)){denied=true;break}
      await go(a);
    }
    return {credit:b.levelsCompleted===level,denied,terminal:b.state,spent:events.length-prior.length,
      remainingUsed:events.length-start,trajectory:digest(events),tail:digest(events.slice(start).map(([a,h])=>[a,h]))};
  }
  try{
    const prefixFacts=await open();
    const {opening,before,allowed}=prefixFacts;
    const baseline=await finish(suffix);
    assert(baseline.credit,code+' invalid teacher');
    const expected=events[prior.length+depth][1];
    const ids=allowed.filter(a=>a>0&&a<6);
    const choices=[...suffix.slice(1),...prefix.toReversed(),...ids,...(allowed.includes(6)?[[31,31],[16,16],[47,47]]:[])];
    const tried=new Set([digest(suffix[0])]);
    let best;
    for(const a of choices){
      if(a===7||!allowed.includes(act(a).actionId)||tried.has(digest(a)))continue;
      tried.add(digest(a));
      assert.deepEqual(await open(),prefixFacts);
      await go(a);
      const observation=sig(b);
      const valid=b.level===level&&b.levelsCompleted===level-1&&b.canUndo;
      const rank=!valid?-1:observation===expected?0:observation===before?1:observation===opening?2:3;
      const candidate={a,observation,rank,spent:events.length-prior.length,common:digest(events)};
      attempts.push(candidate);
      if(valid&&(!best||rank>best.rank))best=candidate;
      if(rank===3||attempts.length>=6)break;
    }
    const data={code,seed,trace:games[code].traceSHA256,level,prior:prior.length,depth,baseline,
      ...prefixFacts,expected,plan:digest(control),attempts,best,arms:{}};
    if(!best)return data;
    for(const method of ['keep','undo','reset','seventh']){
      assert.deepEqual(await open(),prefixFacts);
      await go(best.a);
      assert.equal(digest(events),best.common);
      if(method==='seventh'&&(!b.availableActionIds.includes(7)||b.state!=='NOT_FINISHED'))continue;
      if(method!=='keep')await go(method==='seventh'?7:method);
      const restored=sig(b);
      const atStart=restored===opening,atPrior=restored===before;
      const resume=method==='reset'||method==='seventh'&&atStart;
      const continuation=resume?control:suffix;
      // Credit under the prescribed plan and exact continuation are separate.
      const outcome=await finish(continuation);
      const comparison=events.slice(prior.length+depth+1+(method==='keep'?0:1)+(resume?depth:0)).map(([a,h])=>[a,h]);
      data.arms[method]={restored,atStart,atPrior,resume,exactTail:digest(comparison)===baseline.tail,...outcome};
    }
    return data;
  }finally{e.close()}
}
let errors=0;
for(const c of selection?selection.split(','):Object.keys(games)){
  const path=join(output,c+'.json');
  if(!selection&&existsSync(path))continue;
  try{
    const r=await assess(c);
    save(path,r);
    console.log(c,r.level,r.best?.rank,Object.entries(r.arms).map(([k,v])=>k+':'+Number(v.atStart)+Number(v.atPrior)+Number(v.credit)+Number(v.exactTail)).join(' '));
  }catch(e){console.error(c,e);errors++}
}
if(errors)process.exitCode=1;
