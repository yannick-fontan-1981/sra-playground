// U735. A historical counterexample on one admitted development trajectory.
// No prefix assistance. The only switch occurs after the first credit.
// Subsequent commands remain the responsibility of the historical host.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {dispatcher} from '../hid/native.mjs';
import {isolate,publicBoard} from './handover-probe.mjs';
import {intact} from './intact-seals.mjs';
import {openCode} from './discovery-roster.mjs';
import {trainingPacket} from './panel.mjs';
import {read,digest,game,save,check} from './harness.mjs';
import {replay} from './replay.mjs';

const act='factoredmodeljointcreditrecorded',passive='factoredmodeljointcreditwatch';
// A second stage crosses three residual representations, with and
// without the learned rule. Comparisons in the first stage remain intact.
export const geometry=Object.fromEntries([false,true].flatMap(accepted=>
  Array.from({length:8},(_,mask)=>{
    const omit=['memory','areas','outlines'].filter((_,j)=>mask&(1<<j));
    if(!accepted)omit.push('confirmed');
    return ['geometry'+Number(accepted)+mask,{policy:act,omit}];
  })));
export const settings={
  ...geometry,
  control:{policy:passive},treatment:{policy:act},
  noRenewal:{policy:act,post:'watch'},noAdvice:{policy:act,post:'mute'},
  noAdviceControl:{policy:passive,post:'mute'},
  blank:{policy:act,blank:true},blankControl:{policy:passive,blank:true},
  base:{policy:act,post:'watch',blank:true},
  ...Object.fromEntries([['slow',passive,8],['quick',act,2]].flatMap(([prefix,policy,size])=>
    [false,true].flatMap(clear=>Array.from({length:size},(_,keep)=>
      [prefix+(clear?'Clear':'Keep')+keep,{policy,keep,omit:clear?['laws']:[]}]))))
};
const visible=({frame,level,levelsCompleted,state,availableActionIds})=>
  ({frame,level,levelsCompleted,state,availableActionIds});
export async function run(name,examples,h){
  const config=settings[name];assert(config);
  const {code,seed,levels,opening}=h;
  openCode(code);
  assert.equal(digest(examples),h.memoryDigest);
  const subject=await isolate(examples,undefined,config);
  const device=dispatcher(seed);
  const steps=[],cost=[0],decisions=[],times=[],{budgets}=game.get(code);
  let x,enter=true,cut,stats;
  try{
    x=await device.send({type:'load',code,level:1});
    assert.equal(digest(visible(x)),opening);
    while(x.state!=='WIN'&&cost.at(-1)<budgets[x.level-1]){
      if(enter){
        const b=await subject.send({type:'enter',intervention:'retain',board:publicBoard(x,0,true)});
        if(b.cut){
          assert(!cut&&x.levelsCompleted===1);
          cut={...b.cut,after:steps.length,opening:digest(visible(x))};
        }
        enter=false;
      }
      const left=budgets[x.level-1]-cost.at(-1),start=performance.now();
      const d=await subject.send({type:'decision',left});
      times.push(performance.now()-start);
      if(d.abstain)break;
      const {request:q,inspection,question,strategy}=d;
      decisions.push({inspection,question,strategy,left});
      assert(q.type==='action'?x.availableActionIds.includes(q.actionId):
        q.type==='undo'?x.canUndo:q.type==='reset');
      const before=x;
      x=await device.send(q);
      const s={level:before.level,action:q.type==='action'?q.actionId:q.type,...q.data&&{point:q.data},
        ...q.type==='action'&&x.frames?.length>1&&{film:digest(x.frames),images:x.frames.length},
        changed:digest(before.frame)!==digest(x.frame),after:digest(visible(x))};
      steps.push(s);cost[cost.length-1]++;
      const observed=await subject.send({type:'return',request:q,board:publicBoard(x,0,false)});
      assert(observed.observed);
      if(before.levelsCompleted<x.levelsCompleted){
        enter=true;
        if(x.levelsCompleted<levels)cost.push(0);
      }
    }
    stats=await subject.finish();
  }finally{subject.close();device.close()}
  const r=check({code,seed,levels,opening,view:'native',policy:'credit-'+name+'-'+config.policy,
    hash:digest(steps),steps,state:x.state,cost,finished:x.state==='WIN',won:x.levelsCompleted});
  const proof=await replay(r);
  if(['control','treatment'].includes(name)){
    const ref=read('docs/unified/evidence/U683o-model.json.gz').runs
      .find(q=>q.policy==='counted-'+config.policy).records.find(t=>t.code===code);
    assert.equal(r.hash,ref.hash);
    assert.equal(proof.physical,ref.physical);
    assert.deepEqual(proof.reached,ref.reached);
  }
  return {...r,proof,name,config,decisions,cut,times,stats};
}
export async function sample(root,names){
  const code='SS18';
  openCode(code);
  const h=read('docs/unified/evidence/U722b-intact.json.gz').run.records.find(t=>t.code===code);
  const examples=await trainingPacket(intact,code);
  for(const name of names){
    assert(Object.hasOwn(settings,name));
    const path=root+'-'+name+'.json.gz';assert(!existsSync(path));
    const v=await run(name,examples,h);
    assert(v.cut);
    save(path,v);
    console.log(name,v.won,v.steps.length,v.cut.after,JSON.stringify(v.steps[v.cut.after]?.point),
      v.hash.slice(0,10),Math.round(v.stats.time));
  }
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
  await sample(process.argv[2],process.argv[3].split(','));
