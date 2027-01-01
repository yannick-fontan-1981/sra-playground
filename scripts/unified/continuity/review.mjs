import assert from 'node:assert/strict';
import {scene} from './arena.mjs';
import {stamp} from './pipe.mjs';

export const max=a=>Math.max(0,...a);
export const sum=a=>a.reduce((n,x)=>n+x,0);
export const score=rows=>sum(rows.map(r=>Number(r.credit)));
const commands=r=>r.history.map(x=>x.command??null);
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const totalLimit={search:60000,walks:8,edges:300000,investigations:3,probes:11,tests:12288};
function replay(entry,row){
  const game=scene(entry,entry.view);
  let frame=game.input,stop=false;
  const left={...totalLimit};
  assert.equal(row.history.length,row.images.length);
  assert(row.history.length>0&&row.history.length<=entry.limit);
  assert.deepEqual(Object.keys(frame).sort(),['before','command','frame','menu','remaining']);
  // Independent criterion for a terminal hit. No negative outcome
  // is turned into a positive or negative example for its alternative.
  const hit=(entry.active[0]+entry.active[1]+Number(entry.reverse))%2===0?1:0;
  let expected=false;
  for(const [j,s] of row.history.entries()){
    assert(!stop);
    assert.equal(stamp(frame),row.images[j]);
    assert(s.preBranches<=s.branches&&s.branches<=32);
    assert.deepEqual(Object.keys(s.spent),Object.keys(left));
    for(const k of Object.keys(left)){
      assert(Number.isSafeInteger(s.spent[k])&&s.spent[k]>=s.before[k]&&s.before[k]>=0);
      left[k]-=s.spent[k];assert(left[k]>=0);
    }
    const op=s.command;
    const receipt=game.submit(op);
    if(op?.d===6){
      const inside=game.boxes.map(box=>box.some(([x,y])=>x===op.p[0]&&y===op.p[1]));
      assert.equal(inside.filter(Boolean).length,1);
      assert.equal(s.preserve,inside[1]);
      expected=inside[hit]&&!entry.impossible;
      stop=true;
    }else if(op?.d===5){
      assert.equal(s.spent.probes,1);assert.equal(s.spent.investigations,1);
      stop=!!entry.danger||j+1>=entry.limit;
    }else{assert(!op);stop=true}
    assert.equal(receipt.end,stop);
    assert.equal(!!receipt.credit,expected);
    frame=receipt.next;
  }
  assert(stop);
  assert.equal(row.credit,expected);
}
export function audit(entries,record,law){
  assert.equal(entries.length,record.rows.length);
  entries.forEach((v,i)=>replay(v,record.rows[i]));
  const all=record.rows.flatMap(r=>r.history);
  assert.equal(all.length,record.measures.length);
  assert.equal(stamp([record.rows,law]),record.result);
  return all;
}
export const by=(entries,pred)=>entries.flatMap((x,i)=>pred(x)?[i]:[]);
export const modes=['visible','latent','inverse','hazard','noEffect','late','short'];
const identity=({view,...rest})=>stamp(rest);
export function splits(deck){
  const index={all:deck.map((_,i)=>i)};
  for(const k of ['motion','refusal','exchange','shear']){
    index[k]=by(deck,v=>v.kind===k);
    for(const m of modes)index[k+'/'+m]=by(deck,v=>v.kind===k&&v.mode===m);
  }
  for(const m of modes)index[m]=by(deck,x=>x.mode===m);
  for(const f of [0,1]){
    index['seen'+f]=by(deck,x=>+x.face===f&&['latent','visible','late'].includes(x.mode));
    index['base'+f]=by(deck,x=>+x.face===f&&x.mode==='latent'&&
      x.kind===(f?'refusal':'motion'));
    index['new'+f]=by(deck,x=>+x.face===f&&x.mode==='latent'&&x.kind==='shear');
  }
  return index;
}
export function certificate(deck){
  const groups=new Map();
  for(const entry of deck){
    const key=stamp([entry.kind,entry.seed,entry.face,entry.repeated,entry.active,entry.view]);
    if(!groups.has(key))groups.set(key,{});
    groups.get(key)[entry.mode]=entry;
  }
  for(const set of groups.values()){
    assert.equal(Object.keys(set).length,7);
    const twins=['latent','inverse','noEffect','hazard'].map(k=>scene(set[k],set[k].view));
    const expected=stamp(twins[0].input);
    assert(twins.every(t=>stamp(t.input)===expected));
    assert.notEqual(twins[0].target,twins[1].target);
    const replies=twins.map(t=>t.submit({d:5}));
    assert(replies[3].end);
    assert(replies.slice(0,3).every(r=>stamp(r.next)===stamp(replies[0].next)));
  }
  return {copies:groups.size,physical:by(deck,x=>!x.impossible).length,
    unobservableReversals:groups.size};
}
export function pairCheck(deck,rows){
  const twin=new Map();
  for(const [i,e] of deck.entries()){
    if(!['latent','inverse','noEffect','hazard'].includes(e.mode))continue;
    const key=stamp([e.kind,e.seed,e.face,e.repeated,e.active,e.view]);
    if(!twin.has(key))twin.set(key,{});
    twin.get(key)[e.mode]=rows[i];
  }
  for(const {latent,inverse,hazard,noEffect} of twin.values()){
    assert(same(commands(latent),commands(inverse)));
    assert(same(commands(latent),commands(noEffect)));
    assert(same(commands(latent)[0],commands(hazard)[0]));
    assert(score([latent,inverse])<=1&&!noEffect.credit);
  }
}
export function group(deck,idx,rows){
  const g=new Map(),subset=idx.map(i=>rows[i]);
  for(const i of idx){
    const key=identity(deck[i]);
    if(!g.has(key))g.set(key,[]);
    g.get(key).push(rows[i]);
  }
  const sets=[...g.values()];
  assert(sets.every(t=>t.length===2));
  const h=subset.flatMap(r=>r.history);
  return {n:idx.length,won:score(subset),pairs:g.size,
    both:sets.filter(t=>score(t)===2).length,
    split:sets.filter(t=>score(t)===1).length,
    gestures:h.filter(t=>t.command).length,measures:h.filter(t=>t.command?.d===5).length,
    silent:h.filter(t=>!t.command).length,cuts:sum(h.map(t=>t.cuts)),
    asks:h.filter(t=>t.need?.length>0).length,
    claims:h.filter(t=>t.origin==='rebound').length,
    successAfterRead:subset.filter(t=>t.credit&&t.history.length>1).length,
    bound:h.filter(t=>t.attached).length,decidable:h.filter(t=>t.forecast).length};
}
export function difference(a,b,idx){
  let plus=0,minus=0,acted=0,asked=0,calculated=0,preparation=0,first,win,loss;
  for(const i of idx){
    const r=a[i],s=b[i];
    if(!r.credit&&s.credit){plus++;win??=i}
    if(r.credit&&!s.credit){minus++;loss??=i}
    if(!same(commands(r),commands(s))){acted++;first??=i}
    if(!same(r.history[0].need??[],s.history[0].need??[]))asked++;
    if(!same(r.history[0].observation,s.history[0].observation))calculated++;
    if(!same(r.history[0].before,s.history[0].before))preparation++;
  }
  return {plus,minus,acted,asked,calculated,preparation,first,win,loss};
}
export function timing(record){
  const all=record.measures;
  const summary=xs=>{
    const v=[...xs].sort((a,b)=>a-b);
    const q=p=>v[Math.ceil(v.length*p)-1]??0;
    return {n:v.length,total:sum(v),median:q(.5),p95:q(.95),max:q(1)};
  };
  return {...record.timing,pre:summary(all.map(m=>m[0])),
    post:summary(all.map(m=>m[1])),cpuMicro:summary(all.map(m=>m[2]))};
}
export function ledger(h){
  const add=k=>sum(h.map(t=>t[k]));
  const section=k=>Object.fromEntries(Object.keys(totalLimit).map(n=>[n,sum(h.map(t=>t[k][n]))]));
  return {turns:h.length,before:section('before'),total:section('spent'),
    ceiling:max(h.map(t=>t.branches)),firstCut:h.findIndex(t=>t.cuts>0),cuts:add('cuts'),
    constructed:add('constructed'),comparisons:add('compared'),questions:add('questions'),
    interpreted:add('perceived'),relatives:add('built'),fits:add('fit'),revisions:add('invalidations'),
    maxFrontier:max(h.map(t=>Math.max(t.peak,t.fittingPeak))),calls:h.filter(s=>s.chain?.length>0).length};
}
