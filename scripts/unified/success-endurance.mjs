// Retrospective evidence, all public animation frames and no private state.
import assert from 'node:assert/strict';
import {dispatcher} from '../hid/native.mjs';
import {bench,signature} from './interventions.mjs';
import {reference} from './teaching-sources.mjs';
import {read,save,digest,evidence} from './harness.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {arena,field} from '../../src/gsa/factors/arena.mjs';
import {duration} from '../../src/gsa/factors/metered.mjs';
const path=evidence+'U212q-rounds.json.gz';
export async function collect({source:r}){
  const h=dispatcher(r.seed),b=bench(h,r);
  const films=[],rows=[];
  try{
    let before=await b.prefix(0),g;
    for(const [i,k]of r.steps.entries()){
      const s=scan(before.frame);
      if(!i||r.steps[i-1].level!==k.level)g=arena(s);
      const v=field(g,s);
      const after=await b.advance(i);
      films.push(after.frames??[]);
      const a=typeof k.action==='number'?duration(g,v,k.action,after.frames):undefined;
      const credit=after.levelsCompleted>=k.level;
      const q=credit?undefined:field(g,scan(after.frame));
      rows.push({i,credit,action:k.action,level:k.level,mode:v?.mode,self:v?.self,time:v?.time,
        reserve:v?.stock,result:a,position:q?.self,next:q?.time?.used,available:q?.stock?.left});
      before=after;
    }
    return {origin:r.hash,rows,films,costs:b.costs};
  }finally{h.close()}
}
if(import.meta.main&&process.argv[2]==='--capture'){
  const t=await collect(reference('FITE'));save(path,t);
  console.log(t.rows.length,t.films.reduce((n,q)=>n+q.length,0));
}
import {WitnessPaths} from '../../src/gsa/factors/witness-paths.mjs';
const receipts=evidence+'U212q-prefixes.json.gz';
export function compress(w){
  const {source:r,audit}=w;
  const report=[];
  for(let level=1;level<=r.levels;level++){
    const h=new WitnessPaths(),start=r.steps.findIndex(t=>t.level===level);
    let best;
    for(let i=start;r.steps[i]?.level===level;i++){
      const t=r.steps[i];
      best=h.note(audit.rows[i].before.hash,t.action,t.after,{host:typeof t.action==='string'});
    }
    assert(best);
    report.push({start,level,best});
  }
  return report;
}
export async function retest(w){
  const h=dispatcher(w.source.seed),b=bench(h,w.source),rows=[];
  try{
    let root=await b.prefix(0);
    for(const {start,level,best}of compress(w)){
      const events=[];
      const initial=signature(root);
      for(const index of best.indexes){
        const i=index+start,t=w.source.steps[i];
        const origin=signature(root)===w.audit.rows[i].before.hash;
        root=await b.call(t);
        const hash=signature(root);
        events.push({index,action:t.action,origin,hash,match:hash===t.after,
          film:t.film?digest(root.frames)===t.film:null,credit:root.levelsCompleted>=level});
        if(root.levelsCompleted>=level)break;
      }
      console.log(level,best.count,best.commands.join(''),events.every(t=>t.match),events.at(-1).credit);
      rows.push({start,level,best,initial,events});
      if(signature(root)!==w.source.steps[start+best.count-1].after&&level<w.source.levels)
        root=await b.prefix(start+best.count);
    }
    return {origin:w.source.hash,rows,costs:b.costs};
  }finally{h.close()}
}
if(import.meta.main&&process.argv[2]==='--replay')save(receipts,await retest(reference('FITE')));

import {interval,changes} from '../../src/gsa/factors/decision-intervals.mjs';
export function enduranceEvidence(){
  const raw=read(path),run=read(receipts),ledger=read(evidence+'U211c/decisions/FITE.json.gz');
  assert.equal(raw.origin,ledger.head.origin);assert.equal(run.origin,raw.origin);
  assert.equal(ledger.events.length,raw.films.length);
  let spans=0,fatal=0,still=0,stationaryWins=0,unchanged=0,hosts=0,refuted=0;
  for(const [i,t] of raw.rows.entries()){
    const {proposal:p,observation:o,assessment:a}=ledger.events[i];
    assert.equal(p.action[0],t.action);assert.equal(p.level,t.level);
    assert.equal(o.credit,t.credit);assert.equal(t.i,i);
    if(o.film)assert.equal(o.film,digest(raw.films[i]));
    refuted+=a.revise.length;
    if(typeof t.action==='string'){hosts++;continue}
    const r=t.result,events=changes(r);
    const q=interval(t.time.left,t.reserve.left,events);
    assert.equal(digest(q),digest(o.detail.verification));
    assert.equal(q.alive,!r.spent);assert.equal(q.elapsed,r.progress);
    assert.equal(q.complete,t.credit);
    if(r.progress>1)spans++;
    if(r.spent)fatal++;
    if(!r.moves.length&&r.progress){still++;if(t.credit)stationaryWins++}
    if(!r.moves.length&&!r.forced.length&&!r.progress&&!r.spent)unchanged++;
  }
  const lengths=[];
  let start=0,prior=ledger.events[0].proposal.before;
  for(const t of run.rows){
    const h=new WitnessPaths();
    assert.equal(t.start,start);assert.equal(t.initial,prior);
    let route;
    do{
      const {proposal:p,observation:o}=ledger.events[start++];
      assert.equal(p.level,t.level);
      const [cmd]=p.action;
      route=h.note(p.before,cmd,o.after,{host:typeof cmd==='string'});
      if(o.credit)break;
    }while(start<ledger.events.length);
    assert.deepEqual(t.best,route);
    assert(h.check(route,t.events.map((v,k)=>{
      assert(v.match&&v.origin&&v.film);
      assert.equal(v.index,route.indexes[k]);assert.equal(v.credit,k===t.events.length-1);
      const before=prior;prior=v.hash;
      return {before,action:v.action,after:v.hash};
    })));
    lengths.push(t.events.length);
  }
  assert.equal(start,ledger.events.length);
  const pairs=read(evidence+'U212q-paired.json.gz').map(({row,decisions})=>{
    const a=decisions.flatMap(t=>t?.modelReceipt?.inference?.audit??[]);
    return {view:row.view,won:row.won,steps:row.steps.length,uses:a.length,
      compared:a.filter(t=>t.compared).length,compatible:a.filter(t=>t.supported).length,
      returns:a.filter(t=>t.edge?.saved>0).length,
      substituted:decisions.filter(t=>t?.modeling?.question?.inference?.substituted).length};
  });
  return {source:raw.origin,proof:ledger.summary.proof,route:digest(run),lengths,spans,
    fatal,still,stationaryWins,unchanged,hosts,refuted,pairs};
}
