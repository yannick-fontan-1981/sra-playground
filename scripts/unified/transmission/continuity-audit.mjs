// Development examiner only. Reconstruct the two directions of transfer,
// including the unprofitable ones. This file is NEVER in a student room.
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {check,read,digest,save} from '../harness.mjs';
import {openCode} from '../discovery-roster.mjs';
import {reportCost} from '../reconstruct.mjs';

const directory='docs/unified/evidence/';
const target=directory+'U871a-directions.json';
const games=['LS19','LS20'];
const take=(label,json=false)=>read(directory+label+(json?'.json':'.json.gz'));
function first(r,s){
  const i=r.events.findIndex((e,j)=>digest(e.proof.command??null)!==
    digest(s.events[j]?.proof.command??null));
  if(i<0)return null;
  const view=t=>t?.proof?{command:t.proof.command??null,remaining:t.before,
    prices:reportCost(t).spent}:null;
  return {at:i+1,reference:view(r.events[i]),alternative:view(s.events[i])};
}
const summary=t=>({won:t.won,cost:t.cost,steps:t.steps.length,hash:t.hash,
  reached:t.proof.reached,closing:t.events.at(-1).proof.lack??null});
const reg=(r,i)=>r.events[i-1].review?.reads.find(t=>t.relation==='registration');
const count=v=>v.filter(x=>x>=0).length;
function readTransitions(r){
  const masks=[],changes=[],refusals=[],moves=[];
  for(const [j,e]of r.events.entries()){
    const at=j+1;
    const use=e.review?.reads.find(t=>t.relation==='response')?.revision;
    const group=use?.assembly;
    if(group?.fragments?.length)masks.push({at,proof:group.fragments,held:group.retained});
    if(use?.refusal)refusals.push(at);
    if(use?.transfer?.witness){
      const {parts,scale}=use.transfer.witness;
      moves.push({at,parts,scale});
    }
    const revision=reg(r,at)?.revision;
    if(!revision?.candidate||!revision.before||!revision.seen)continue;
    const {before,seen}=revision;
    const info=r.events[j+1]?.proof.requests.find(t=>t.rel==='registration')?.information;
    const request=r.events[j+1]?.proof.acquisition;
    const maps=request?.inferred?.find(t=>t.site===revision.candidate)?.maps;
    if(!maps||!info?.requirements)continue;
    assert.deepEqual(info.readings,seen);
    for(const m of maps){
      assert.deepEqual(m.toSorted((a,b)=>a-b),before.map((_,i)=>i));
      assert.deepEqual(m.map(k=>before[k]),seen);
    }
    const conserved=digest(before.toSorted())===digest(seen.toSorted());
    changes.push({at,informationAt:at+1,active:count(before),returned:count(seen),
      goal:count(info.requirements),conserved,transformations:maps.length,
      stop:request.stop??null});
  }
  return {masks,changes,refusals,moves};
}
function compare(label,ref,arms,latest=false){
  const {items}=take(label);
  return Object.fromEntries(games.map(code=>{
    openCode(code);
    const index=new Map(items.filter(t=>t.origin.code===code).map(t=>[t.arm,t]));
    function get(arm){
      const t=index.get(arm);
      assert(t,label+' '+arm+' '+code);
      const r=t.result;
      assert.equal(t.seal,digest(r));
      check(r);assert.equal(r.proof.hash,r.hash);
      return r;
    }
    const a=get(ref);
    const comparisons=Object.fromEntries(arms.map(arm=>{
      const b=get(arm);
      assert.equal(a.opening,b.opening);
      return [arm,{...summary(b),first:first(a,b)}];
    }));
    const s={code,source:index.get(ref).source,opening:a.opening,reference:summary(a),comparisons};
    if(latest){
      s.support=readTransitions(a);
      if(code==='LS20'){
        s.restriction=reg(a,42).revision;
        s.classAt188=a.events[187].proof.acquisition.preserveClass;
        s.priorAt315=a.events[314].proof.acquisition.local;
        s.ranges=[352,362].map(i=>({at:i,status:reg(a,i).status,
          ...reg(a,i).actual.displacement}));
      }
    }
    return [code,s];
  }));
}
function references(){
  const {reuse,expectation}=take('U843a-premiers-niveaux',true);
  return Object.fromEntries(games.map(code=>{
    const r=reuse.examples[code],e=expectation.examples[code];
    const evidence=['model','single','insistent','noresume','withheld'].map(k=>
      [k,r.observations[k]]);
    return [code,{source:reuse.source,base:r.first.changes[0].transfer,
      controls:Object.fromEntries(evidence),next:{source:expectation.source,
        with:e.observations.model,without:e.observations.prior}}];
  }));
}
function analogue(){
  const {edges,partial}=take('U844a-challenges',true);
  const get=(label,controls,modes)=>{
    const {fixed,digest:seal}=take(label);
    assert.equal(seal,digest(fixed));
    return {seal,domains:modes,data:Object.fromEntries(controls.map(k=>
      [k,modes.map(mode=>fixed.data[k].stats[mode].won)]))};
  };
  return {lossOfPart:partial.filter(t=>t.held!==t.follows).length,
    missed:edges.filter(t=>!t.insistent&&!t.attempt&&t.lifted).length,
    falseRetries:edges.filter(t=>t.insistent&&t.attempt&&!t.lifted).length,
    retention:get('U845b-continuity',['cold','localX','localY','afterX','afterY','model','oppositeOrder'],
      ['base0','base1','new0','new1','all']),
    inquiry:get('U847b-investigation',['cold','contact','model','reverseOrder'],
      ['transfer/familiar','transfer/opposite','all'])};
}
export function audit(){
  const initial=references(),synthetic=analogue();
  const stages={};
  const rows=[
    ['U846b-native','model','strict anywhere stubborn passive direct short'],
    ['U854b-cases','joined','previous neither action recurrence frozen direct'],
    ['U855b-cases','joined','previous anonymous constant indivisible direct'],
    ['U856b-cases','joined','previous clock fixed myopic separate direct'],
    ['U857b-cases','joined','previous fresh erased range cancel solid direct'],
    ['U868b-general','active','empty unlinked passive restart']
  ];
  for(const [name,base,arms]of rows)stages[name]=compare(name,base,arms.split(' '),base==='active');
  const old=stages['U846b-native'];
  assert.equal(old.LS19.comparisons.strict.first.at,5);
  assert.equal(old.LS20.comparisons.anywhere.first.at,16);
  const {LS19:x,LS20:y}=stages['U868b-general'];
  for(const v of Object.values(stages))for(const code of games)
    assert.equal(v[code].opening,old[code].opening);
  assert.deepEqual(x.reference.cost,[5,32]);
  assert.deepEqual(x.support.masks.map(t=>t.at),[4,19,21,30]);
  assert(x.support.masks.every(t=>t.held));
  const absent=x.support.changes.find(t=>t.at===20);
  assert.equal(absent.transformations,0);assert(!absent.conserved);
  assert.deepEqual([absent.active,absent.returned,absent.goal],[6,5,6]);
  assert.equal(y.support.changes.find(t=>t.at===36).transformations,2);
  assert.equal(y.restriction.remaining,1);
  assert.equal(y.classAt188.possibilities,2);
  assert.equal(y.comparisons.empty.first.at,42);
  assert.deepEqual(y.reference.cost,[17,47,44,51,50,102,77]);
  for(const s of [x,y])assert.equal(s.reference.hash,s.comparisons.restart.hash);
  return {initial,synthetic,stages};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const result=audit();
  if(process.argv.includes('--write')){
    assert(!existsSync(target));save(target,result);
  }
  assert.deepEqual(result,read(target));
  console.log(digest(result));
  for(const [k,v]of Object.entries(result.stages)){
    console.log(k,...games.map(c=>v[c].reference.won+' in '+v[c].reference.steps));
  }
}
