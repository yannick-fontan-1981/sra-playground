// Replay the public decisions with transient frames. The only messages
// sent to the environment are a load, public actions, undo and reset.
// All forks are kept separate from the policy and its online memory.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {dispatcher} from '../hid/native.mjs';
import {bench,signature} from './interventions.mjs';
import {save,evidence,read,digest,game} from './harness.mjs';
import {sources,validate} from './graduate-bench.mjs';
import {archive} from './graduate-archive.mjs';
import {KeyedMotion} from '../../src/gsa/factors/keyed-motion.mjs';
import {displace} from '../../src/gsa/factors/layers.mjs';
import {encounter,meaning,indication,responseRole} from '../../src/gsa/factors/legend-feedback.mjs';
import {scan,move} from '../../src/gsa/factors/scene.mjs';

const study='DIM6';
function collect(probe,s,d,left){
  const {g,state}=probe;
  const r=g.roles[state.turn],future=displace(g,state,d);
  const f=encounter(g,state,d,future);
  if(!f)return;
  const reverse={...g,roles:g.roles.map(t=>t===r?{...t,push:!t.push}:t)};
  const opposite=displace(reverse,state,d);
  const material=f.visible;
  const advanced=!!future&&future.p[f.actor]!==state.p[f.actor];
  const alternatives=g.roles.map(v=>responseRole(v,meaning(v,material),advanced)??'unknown');
  const uniform=alternatives.filter(v=>v!=='unknown');
  const dominating=uniform.filter(v=>uniform.filter(x=>x===v).length*2>uniform.length)[0];
  const cell=u=>u?.p[f.actor]??state.p[f.actor];
  const prediction={d,left,...f,outcome:responseRole(r,f.expected,advanced),cascade:f.response??f.expected,active:r.a,other:alternatives[(f.actor+1)%alternatives.length],
    pooled:dominating??'abstain',swapped:({support:'barrier',barrier:'support'})[f.expected]??f.expected,
    contact:r.push?'ahead':'behind',start:cell(state),predicted:cell(future),reverse:cell(opposite)};
  return result=>{
    const n=scan(result.frame),film=result.frames;
    const signal=indication(g,state,f,s.rows,n.rows,film);
    const reproduce=indication(g,state,f,s.rows,n.rows,[n.rows]);
    assert(!reproduce);
    const visible=g.m.cells.flatMap((t,i)=>{
      const [x,y]=t.source;
      const h=g.m.stride>>1;
      const active=n.rows[y]?.[x]===g.k.mark&&
        [[x-h,y],[x+h,y],[x,y-h],[x,y+h]].every(([i,j])=>n.rows[j]?.[i]===r.a);
      return active?[i]:[];
    });
    const visited=visible.length===1?visible[0]:undefined;
    return {...prediction,visited,observed:signal?.role,sample:signal?.signal,
      film:film?.length?digest(film):null};
  };
}
const hits=(a,k)=>a.filter(t=>t[k]===t.observed).length;
function score(rows){
  const linked=rows.filter(t=>t.observed),position=rows.filter(t=>t.visited!=null);
  const byHue=Object.groupBy(linked,t=>t.visible);
  const conflict=Object.entries(byHue).filter(([,v])=>new Set(v.map(t=>t.observed)).size>1);
  const separating=position.filter(t=>t.predicted!==t.reverse);
  const counts=(ts,f)=>Object.fromEntries(Object.entries(Object.groupBy(ts,f)).map(([k,v])=>[k,v.length]));
  return {probes:rows.length,interpreted:linked.length,exact:linked.filter(t=>t.visible===t.sample).length,
    roles:counts(linked,t=>t.observed),expected:hits(linked,'expected'),outcome:hits(linked,'outcome'),cascade:hits(linked,'cascade'),rotatedActor:hits(linked,'other'),
    pooled:hits(linked,'pooled'),pooledAbstain:linked.filter(t=>t.pooled==='abstain').length,swapped:hits(linked,'swapped'),
    conflicting:conflict.map(([hue,v])=>[hue,counts(v,t=>t.observed)]),
    accessible:position.length,correct:position.filter(t=>t.predicted===t.visited).length,
    discriminating:separating.length,aheadOrBehind:separating.filter(t=>t.predicted===t.visited).length,
    opposite:separating.filter(t=>t.reverse===t.visited).length};
}
export async function profile(){
  const r=sources.find(t=>t.code===study),entry=read(archive).cases.find(t=>t.code===study);
  const a=validate(r,entry.audit);
  const memory=['U141','U142'].flatMap(v=>read(evidence+v+'-inferences.json.gz').folds
    .find(f=>f.test.includes(study)).models.inferences);
  const x=new KeyedMotion(memory);
  const h=dispatcher(r.seed);
  const {call,costs,prefix,advance,restore}=bench(h,r);
  const rows=[],cards=[];
  try{
    let current=await prefix(0),start=0;
    for(const [i,step] of r.steps.entries()){
      const {before,forks}=a.rows[i],menu=current.availableActionIds,l=step.level;
      if(start===i)x.boundary();
      const s=scan(current.frame),left=game.get(study).budgets[l-1]-(i-start);
      const p=x.propose(s,menu,left);
      assert.equal(p.command.d,step.action);
      if(step.point)assert.deepEqual(p.command.p,[step.point.x,step.point.y]);
      if(start===i)cards.push(x.g.roles.map(t=>({actor:t.a,load:t.b,walk:t.walk,walls:t.walls,cue:t.cue})));
      const test=(kind,d)=>{
        const check=collect(x,s,d,left);
        return n=>{
          if(!check||n.levelsCompleted!==before.won||n.state!=='NOT_FINISHED')return;
          rows.push({i,l,kind,...check(n)});
        };
      };
      for(const f of forks){
        if(!move(f.command.action))continue;
        const inspect=test(f.kind,f.command.action);
        const n=await call(f.command);
        assert.equal(signature(n),f.result.hash);inspect(n);
        current=(await restore(i,n,n.levelsCompleted>before.won,start===i,f===forks[0])).state;
        assert.equal(signature(current),before.hash);
      }
      const inspect=test('observed',step.action),next=await advance(i);
      const credit=next.levelsCompleted>before.won;
      inspect(next);
      x.observe(s,credit?null:scan(next.frame),p.command,credit,p,next.frames);
      if(credit)start=i+1;
      current=next;
    }
    assert.equal(current.state,'WIN');
  }finally{h.close()}
  const report={source:r.hash,proof:digest(rows),cards,rows,costs,
    observed:score(rows.filter(t=>t.kind==='observed')),counterfactual:score(rows.filter(t=>t.kind!=='observed'))};
  return report;
}
// Separate environments for the rule proposed after the first set
// of forks. Include every direction off the observed route at each
// third directional proposal, and every contact with a load.
export async function challengeProfile(r){
  const cutoff=r.intents.findIndex(t=>t.inference?.scope!=='key');
  const length=cutoff<0?r.steps.length:cutoff;
  const memory=['U141','U142'].flatMap(v=>read(evidence+v+'-inferences.json.gz').folds
    .find(f=>f.test.includes(r.code)).models.inferences);
  const x=new KeyedMotion(memory);
  const h=dispatcher(r.seed);
  const {call,costs,prefix,advance,restore}=bench(h,r);
  const rows=[];
  let directions=0;
  try{
    let current=await prefix(0),start=0;
    for(let i=0;i<length;i++){
      const step=r.steps[i],before=signature(current),menu=current.availableActionIds,l=step.level;
      if(start===i)x.boundary();
      const s=scan(current.frame),left=game.get(r.code).budgets[l-1]-(i-start);
      const p=x.propose(s,menu,left);
      assert.equal(p?.command.d,step.action,r.code+' '+i);
      if(step.point)assert.deepEqual(p.command.p,[step.point.x,step.point.y]);
      if(move(step.action)){
        const won=current.levelsCompleted;
        const sample=directions++%3===0;
        for(const d of menu){
          if(!move(d)||d===step.action)continue;
          const future=displace(x.g,x.state,d);
          if(!sample&&encounter(x.g,x.state,d,future)?.expected!=='load')continue;
          const inspect=collect(x,s,d,left);if(!inspect)continue;
          const n=await call({action:d}),credit=n.levelsCompleted>won;
          if(!credit&&n.state==='NOT_FINISHED')rows.push({i,l,kind:'outside',from:before,to:signature(n),...inspect(n)});
          current=(await restore(i,n,credit,start===i)).state;
          assert.equal(signature(current),before);
        }
      }
      const next=await advance(i);
      const credit=next.levelsCompleted>current.levelsCompleted;
      x.observe(s,credit?null:scan(next.frame),p.command,credit,p,next.frames);
      if(credit)start=i+1;
      current=next;
    }
  }finally{h.close()}
  return {code:r.code,source:r.hash,length,directions,rows,costs,measurements:score(rows)};
}
// New public configurations. Seek interactions that disagree with
// a simple blocked = barrier rule. Use a different approach to a load.
// Register both predictions before executing the last command.
export async function detours(r){
  const cutoff=r.intents.findIndex(t=>t.inference?.scope!=='key');
  const length=cutoff<0?r.steps.length:cutoff;
  const memory=['U141','U142'].flatMap(v=>read(evidence+v+'-inferences.json.gz').folds
    .find(f=>f.test.includes(r.code)).models.inferences);
  const x=new KeyedMotion(memory);
  const h=dispatcher(r.seed);
  const {call,costs,prefix,advance}=bench(h,r);
  const rows=[],seen=new Set(),routes=new Set([r.opening,...r.steps.map(k=>k.after)]);
  let refusals=0,stale=0;
  try{
    let current=await prefix(0),start=0;
    for(let i=0;i<length;i++){
      const step=r.steps[i],before=signature(current),menu=current.availableActionIds,l=step.level;
      if(start===i)x.boundary();
      const s=scan(current.frame),left=game.get(r.code).budgets[l-1]-(i-start);
      const p=x.propose(s,menu,left);
      assert.equal(p?.command.d,step.action);
      if(step.point)assert.deepEqual(p.command.p,[step.point.x,step.point.y]);
      const g=x.g;
      const depth=3;
      const short=state=>[state.turn,state.p,state.v,state.layer,state.under,state.over];
      const known=new Set([JSON.stringify(short(x.state))]);
      const queue=[{state:x.state,path:[]}];
      const candidates=new Map();
      for(const {state,path} of queue){
        for(const d of menu.filter(t=>move(t)||t===5)){
          const next=displace(g,state,d);
          if(!next){
            if(!path.length||!move(d))continue;
            const f=encounter(g,state,d,next);
            if(f?.expected!=='load'||!g.roles[f.actor].push)continue;
            const tag=[f.actor,f.at,d,f.beyond].join();
            if(seen.has([l,tag].join())||candidates.has(tag))continue;
            candidates.set(tag,{path,state,d,tag});
          }else if(path.length<depth&&path.length+1<left&&
            (path.length||d!==p.command.d)){
            const stamp=JSON.stringify(short(next));
            if(known.has(stamp))continue;
            known.add(stamp);queue.push({state:next,path:[...path,d]});
          }
        }
      }
      for(const {path,state,d,tag}of candidates.values()){
        const won=current.levelsCompleted;let valid=true;
        for(const action of path){
          current=await call({action});
          if(current.levelsCompleted!==won||current.state!=='NOT_FINISHED'){valid=false;break}
        }
        const origin=signature(current);
        if(routes.has(origin)){valid=false;stale++}
        if(valid){
          const u=scan(current.frame),[a,b]=g.m.cells[state.p[state.turn]].source;
          if(u.rows[b][a]!==g.k.mark)valid=false;
          if(valid){
            const f=collect({g,state},u,d,left-path.length);
            const n=await call({action:d});
            if(n.levelsCompleted===won&&n.state==='NOT_FINISHED'){
              rows.push({i,l,kind:'detour',path,from:origin,to:signature(n),...f(n)});
              seen.add([l,tag].join());
            }
          }
        }
        if(!valid)refusals++;
        current=await prefix(i);
        assert.equal(signature(current),before);
      }
      const next=await advance(i);
      const credit=next.levelsCompleted>current.levelsCompleted;
      x.observe(s,credit?null:scan(next.frame),p.command,credit,p,next.frames);
      if(credit)start=i+1;
      current=next;
    }
  }finally{h.close()}
  return {code:r.code,source:r.hash,length,refusals,stale,rows,costs,measurements:score(rows)};
}
export async function holdout(detour=false){
  const arm=read(evidence+'U148b-results.json.gz').arms[0];
  const trials=[];
  for(const r of arm.rows)if(detour||r.code!==study){
    const t=detour?await detours(r):await challengeProfile(r);trials.push(t);
    console.log(t.code,t.length,JSON.stringify(t.measurements));
  }
  const rows=trials.flatMap(t=>t.rows);
  if(!detour)return {proof:digest(rows),trials,summary:score(rows)};
  // Exclude even non-selected images previously seen as branch outcomes.
  // They never supplied a forecast at that origin, but are not new images.
  const previous=read(evidence+'U148e-profile.json.gz').trials;
  const original=read(archive).cases.find(t=>t.code===study).audit.rows;
  const fresh=trials.flatMap(t=>{
    const excluded=new Set(t.code===study?original.flatMap(a=>a.forks.map(f=>f.result.hash)):
      previous.find(p=>p.code===t.code).rows.map(r=>r.to));
    assert.equal(new Set(t.rows.map(r=>[r.from,r.d].join())).size,t.rows.length);
    return t.rows.filter(r=>!excluded.has(r.from));
  });
  return {proof:digest(rows),trials,summary:score(rows),fresh:score(fresh),freshProof:digest(fresh)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  if(process.argv[2]==='detour'){
    const t=await holdout(true);
    save(evidence+'U148f-profile.json.gz',t);console.log('combined',JSON.stringify(t.summary));
  }else if(process.argv[2]==='outside'){
    const t=await holdout();
    save(evidence+'U148e-profile.json.gz',t);console.log('combined',JSON.stringify(t.summary));
  }else{
    const t=await profile();
    save(process.argv[2]??evidence+'U148d-profile.json.gz',t);
    console.log(t.costs,JSON.stringify(t.observed),JSON.stringify(t.counterfactual));
  }
}
