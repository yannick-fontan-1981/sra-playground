// Falsify already-recorded forecasts with public interventions. The
// original driver cannot see these forks or use them to choose a move.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {dispatcher} from '../hid/native.mjs';
import {inspect} from './panel.mjs';
import {cases,screenFor} from './paired-native.mjs';
import {game,read,save,evidence,digest,sum} from './harness.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {ground} from '../../src/gsa/factors/setting-grounding.mjs';
import {hit} from '../../src/gsa/factors/setting-panels.mjs';
import {chosen,stateOf,testForecast} from '../../src/gsa/factors/setting-pairs.mjs';

const key=p=>digest([p.level,p.levelsCompleted,p.state,p.availableActionIds,p.frame]);
const host=t=>['undo','reset'].includes(t.action);
const request=t=>host(t)?{type:t.action}:
  {type:'action',actionId:t.action,...t.point&&{data:t.point}};
const load=r=>({type:'load',code:r.code,level:1});
function evidenceOf(t){
  const decisions=t.packet.receipt.unified.decisions,claims=[],facts=[];
  for(const [j,d]of decisions.entries()){
    for(const view of d.modelReceipt?.experiment?.views??[]){
      if(view.induced?.status==='supported')facts.push({at:j+1,level:t.packet.receipt.steps[j].level,...view.induced});
    }
    const q=d.modeling?.question?.inference;
    for(const f of q?.contributions??[]){
      const source=facts.find(x=>x.at<j+1&&x.witness.ref===f.witness.ref);
      assert(source);
      assert.deepEqual(source.rule,f.rule);
      assert(q.commit);
      claims.push({j,acquired:source.at,level:source.level,full:q.predicted,...f});
    }
  }
  return {claims,facts};
}

export function select(records){
  // Equal physical routes with identical prospective interventions need
  // only one set of physical forks. Keep counts of the repetitions.
  const groups=new Map();
  for(const {t,spec,episode}of records){
    const {claims,facts}=evidenceOf(t);
    if(!claims.length)continue;
    assert(spec.enabled);
    const id=digest([t.proof.physical,t.packet.receipt.seed,
      claims.map(({witness,...data})=>data)]);
    if(!groups.has(id))groups.set(id,{t,spec,claims,facts,episodes:[]});
    groups.get(id).episodes.push(episode);
  }
  return [...groups.values()];
}

async function contexts(engine,r,t,display){
  const before=[];
  let m,p=await engine.send(load(r)),used=0;
  for(const [j,s]of r.steps.entries()){
    assert.equal(digest(p.frame),t.record[j].raw);
    const view=display.render(p);
    assert.equal(digest(view.frame),t.record[j].seen);
    const z=ground(scan(view.frame),m,{aliases:true});
    assert(z);
    m=z.memory;
    const n=await engine.send(request(s));
    const credit=n.levelsCompleted>p.levelsCompleted;
    before.push({z,key:key(p),used,credit,level:p.level});
    used=credit?0:used+1;
    if(credit||host(s))m={...m,live:false};
    p=n;
  }
  assert.equal(p.levelsCompleted,r.won);
  return before;
}

async function silence(engine,r,display,contexts,claim){
  const {j,i,omit}=claim;
  const {z,used,key:prior,credit,level}=contexts[j];
  assert.equal(r.steps[j].action,5);
  const op=z.controls[i];
  assert.equal(op.who,claim.who);
  const active=op.marks.find(t=>t.row===op.mark);
  assert.equal(active.row,claim.sign);
  const remaining=game.get(r.code).budgets[level-1]-used;
  const info={...claim,executedAt:level,differentLevel:level!==claim.level,remaining};
  const expected=structuredClone(omit);
  // With one gesture left, remove the preceding selector edit instead
  // of paying an additional click. The original receipt must show that
  // this is the very same inactive configuration at identical balances.
  const skip=remaining<2;
  const prev=contexts[j-1];
  if(skip&&(!prev||prev.level!==level||r.steps[j-1].action!==6||
    digest(chosen(prev.z))!==digest(expected.commands)||digest(stateOf(prev.z))!==digest(stateOf(z))))
    return {...info,reason:'budget',gestures:0};
  const prefix=skip?j-1:j;
  const original=chosen(z);
  assert(original[i]);
  original[i]=null;
  assert.deepEqual(original,expected.commands);
  const full={after:claim.full,terminal:claim.full.bags.every(b=>!b.length)};
  assert(testForecast(full,contexts[j+1]?.z,credit));
  let packet=await engine.send(load(r));
  for(let k=0;k<prefix;k++)packet=await engine.send(request(r.steps[k]));
  assert.equal(key(packet),skip?prev.key:prior);
  const [x,y]=hit(active.p,z.view.zoom);
  assert(packet.availableActionIds.includes(6));
  if(skip)assert.deepEqual(r.steps[j-1].point,{x,y});
  const selection=skip?packet:await engine.send({type:'action',actionId:6,data:{x,y}});
  const view=ground(scan(display.render(selection).frame),z.memory,{aliases:true});
  const qualified=view&&selection.levelsCompleted===packet.levelsCompleted&&
    digest(chosen(view))===digest(expected.commands)&&digest(stateOf(view))===digest(stateOf(z));
  const audit={...info,prior,mode:skip?'omit':'toggle',edit:[x,y],selection:key(selection),
    gestures:prefix+Number(!skip)+1};
  if(!qualified||!selection.availableActionIds.includes(5))
    return {...audit,gestures:audit.gestures-1,reason:'unverified withdrawal'};
  const result=await engine.send(request(r.steps[j]));
  const earned=result.levelsCompleted>selection.levelsCompleted;
  const scene=earned?undefined:ground(scan(display.render(result).frame),view.memory,{aliases:true});
  const actual=scene&&stateOf(scene);
  const matched=testForecast(expected,scene,earned);
  const unchanged=!!actual&&digest(actual)===digest(stateOf(z));
  const fullFits=testForecast(full,scene,earned);
  return {...audit,end:key(result),earned,actual,matched,unchanged,fullFits};
}

export async function verify(group){
  const {t,spec,claims,episodes,facts}=group;
  const r=inspect(t.packet),display=screenFor(spec),engine=dispatcher(r.seed);
  try{
    const before=await contexts(engine,r,t,display);
    const checks=[];
    for(const claim of claims)checks.push(await silence(engine,r,display,before,claim));
    const metrics={cases:checks.length,matched:checks.filter(t=>t.matched).length,
      indistinguishable:checks.filter(t=>t.fullFits).length,static:checks.filter(t=>t.unchanged).length,
      elsewhere:checks.filter(t=>t.elsewhere).length,anotherLevel:checks.filter(t=>t.differentLevel).length,
      anotherActor:checks.filter(t=>t.otherActor).length,anotherItem:checks.filter(t=>t.otherItem).length,
      invalid:checks.filter(t=>t.reason).length,
      gestures:r.steps.length+sum(checks,t=>t.gestures)};
    return {code:r.code,episodes,facts,physical:t.proof.physical,checks,metrics};
  }finally{engine.close()}
}
export function population(){
  return ['U196b','U196c'].flatMap((tag,j)=>{
    const spec=cases(j===1);
    return read(evidence+tag+'-episodes.json.gz')
      .map((t,i)=>({t,spec:spec[i],episode:tag+'/'+i}));
  });
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [op]=process.argv.slice(2);
  assert(['--write','--check'].includes(op));
  const cohorts=select(population()),groups=[];
  for(const group of cohorts){
    const out=await verify(group);
    groups.push(out);
    console.log(out.episodes.length,JSON.stringify(out.metrics));
  }
  const path=evidence+'U196d-omissions.json.gz';
  const report={groups,physical:sum(groups,g=>g.metrics.cases),
    appearances:sum(groups,g=>g.metrics.cases*g.episodes.length),matched:sum(groups,g=>g.metrics.matched)};
  if(op==='--write')save(path,report);
  else assert.equal(digest(report),digest(read(path)));
  console.log(report.physical,report.appearances,report.matched);
}
