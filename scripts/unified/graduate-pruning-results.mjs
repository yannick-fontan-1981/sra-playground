// An intervention can suggest a shorter plan, but cannot change the score
// of the original run. Validate composition on a fresh native campaign.
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {read,save,evidence,digest} from './harness.mjs';
import {contrast} from './revision-results.mjs';
import {score} from './revision-priors.mjs';
import {planFile,checkPlans,summary} from './graduate-pruning.mjs';
import {dispatcher} from '../hid/native.mjs';

const resultFile=evidence+'U171-results.json.gz';
const visible=({frame,level,levelsCompleted,state,availableActionIds})=>digest({frame,level,levelsCompleted,state,availableActionIds});
const count=(a,f)=>a.filter(f).length;
const sum=(a,f)=>a.reduce((n,t)=>n+Number(f(t)),0);

export function selection(entry,result,source){
  assert.equal(result.code,entry.code);
  assert.equal(result.design,digest(entry));
  assert.deepEqual(entry.levels.filter(l=>l.pair).map(l=>l.level),result.rows.map(r=>r.level));
  const pairs=[],selected=[],all=[];
  for(const {level,trials}of result.rows){
    const {before,n,pair}=entry.levels[level-1];
    assert.equal(trials.length,2);
    const [a,b]=pair;
    for(const [i,q]of trials.entries()){
      const p=pair[i];
      assert.deepEqual([[q.start,q.n]],p.edits);
      assert.equal(q.prefix,source.steps[before+q.start-2].after);
      assert.equal(q.paid,before+q.used);
      assert(q.used<=n-q.n&&q.used>=q.start-1);
      assert.equal(q.credited,q.reason==='credit');
      assert(['credit','end','unavailable','GAME_OVER'].includes(q.reason));
      if(q.reason==='end')assert.equal(q.used,n-q.n);
      assert.match(q.trajectory,/^[a-f0-9]{64}$/);
      assert.match(q.final,/^[a-f0-9]{64}$/);
      all.push({credit:q.credited,chance:p.chance,commands:p.commands,paid:q.paid});
    }
    const [first,second]=trials;
    const ranked=a.chance>b.chance;
    pairs.push({code:entry.code,level,described:entry.described,ranked,
      sameLocal:a.local===b.local,noSilence:!a.local&&!b.local,local:Math.sign(a.local-b.local),
      top:first.credited,bottom:second.credited,sameCommands:a.commands===b.commands,
      unavailable:trials.some(q=>q.reason==='unavailable')});
    if(ranked&&first.credited){
      // Do not switch to the other trial after observing the outcome.
      selected.push({level,at:before+first.start-1,n:first.n,saved:n-first.used,
        sameLocal:a.local===b.local,sameCommands:a.commands===b.commands});
    }
  }
  return {selected,pairs,all};
}
export function shortened(source,selected){
  const edits=new Set();
  for(const {at,n,level}of selected){
    for(let k=0;k<n;k++){
      assert.equal(source.steps[at+k].level,level);
      assert(!edits.has(at+k));
      edits.add(at+k);
    }
  }
  return source.steps.flatMap(({action,point,level},i)=>edits.has(i)?[]:[{level,action,...point&&{point}}]);
}
async function evaluate(source,selected){
  const trial=shortened(source,selected),env=dispatcher(source.seed);
  try{
    let b=await env.send({type:'load',code:source.code,level:1});
    assert.equal(visible(b),source.opening);
    const frames=[source.opening],lengths=Array(source.levels).fill(0);
    for(const {level,action,point}of trial){
      if(b.levelsCompleted>=level)continue;
      assert.equal(level,b.level);
      const host=typeof action==='string';
      if(host?action==='undo'&&!b.canUndo:b.state!=='NOT_FINISHED'||!b.availableActionIds.includes(action))break;
      b=await env.send(host?{type:action}:{type:'action',actionId:action,...point&&{data:point}});
      frames.push(visible(b));lengths[level-1]++;
    }
    return {plan:digest(trial),before:source.steps.length,after:frames.length-1,
      state:b.state,won:b.levelsCompleted,levels:source.levels,lengths,trajectory:digest(frames)};
  }finally{env.close()}
}
export async function evaluateSet(design,records,sources,prior){
  const pairs=[],all=[],selected={},campaigns={};
  assert.deepEqual(Object.keys(records).sort(),sources.map(r=>r.code).sort());
  for(const entry of design.output){
    const {code}=entry,source=sources.find(t=>t.code===code);
    const view=selection(entry,records[code],source);
    pairs.push(...view.pairs);all.push(...view.all);
    if(!view.selected.length)continue;
    selected[code]=view.selected;
    const c=prior?prior[code]:await evaluate(source,view.selected);
    assert.equal(c.plan,digest(shortened(source,view.selected)));
    assert.equal(c.before,source.steps.length);assert.equal(c.levels,source.levels);
    assert.equal(c.after,sum(c.lengths,x=>x));
    assert.equal(c.state==='WIN',c.won===c.levels);
    if(c.state==='WIN')assert.equal(c.before-c.after,sum(view.selected,t=>t.saved));
    campaigns[code]=c;
  }
  const done=Object.values(campaigns),ordered=pairs.filter(p=>p.ranked);
  const stats={...summary(design),ordered:contrast(ordered),
    tied:contrast(pairs.filter(p=>!p.ranked)),valid:contrast(ordered.filter(p=>!p.unavailable)),
    undescribed:contrast(ordered.filter(p=>!p.described)),
    sameLocal:contrast(ordered.filter(p=>p.sameLocal)),localFavors:contrast(ordered.filter(p=>p.local>0)),
    localAgainst:contrast(ordered.filter(p=>p.local<0)),
    noSilence:contrast(ordered.filter(p=>p.noSilence)),sameCommands:contrast(ordered.filter(p=>p.sameCommands)),
    interventions:all.length,paid:sum(all,p=>p.paid),choices:score(all,p=>p.chance),commands:score(all,p=>p.commands),
    tested:done.length,confirmed:count(done,p=>p.state==='WIN'),before:sum(done,p=>p.before),
    after:sum(done,p=>p.after),saved:sum(done.filter(p=>p.state==='WIN'),p=>p.before-p.after)};
  return {protocol:digest(design),stats,selected,campaigns,pairs,records};
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [mode='--check',dir]=process.argv.slice(2);
  const make=mode==='--write';
  assert(make?dir:mode==='--check');
  const design=read(planFile);
  const sources=checkPlans(design);
  const previous=make?null:read(resultFile);
  const records=dir?Object.fromEntries(sources.map(({code})=>[code,read(join(dir,code+'.json'))])):previous.records;
  const data=await evaluateSet(design,records,sources,dir?undefined:previous.campaigns);
  if(make)save(resultFile,data);
  else assert.equal(digest(data),digest(previous));
  const {stats:s}=data;
  console.log(s.ordered,s.tied,s.sameLocal,s.undescribed,s.tested,s.confirmed,s.saved,s.paid);
}
