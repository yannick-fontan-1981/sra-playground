import assert from 'node:assert/strict';
import {dispatcher} from '../hid/native.mjs';
import {bench,signature} from './interventions.mjs';
import {reference} from './teaching-sources.mjs';
import {evidence,digest,save,read} from './harness.mjs';
const article=evidence+'U212r-restores.json.gz';
const original=evidence+'U148j-transport.json.gz';

// Recreate each intervention from a real prefix. Failed returns must
// remain in the data, including undo on a move that earned no new goal.
export async function challenges({source:r,audit}){
  const h=dispatcher(r.seed),b=bench(h,r);
  const base=read(original);
  assert.equal(r.hash,base.source);
  const rows=[];
  try{
    async function finish(i,from){
      const level=r.steps[i].level,steps=[];
      let credit=false;
      for(let j=from;r.steps[j]?.level===level;j++){
        const st=await b.call(r.steps[j]);
        credit=st.levelsCompleted>=level;
        steps.push(signature(st));
        if(credit)break;
      }
      return {proof:digest(steps),credit,count:steps.length,
        same:steps.every((v,k)=>v===r.steps[from+k].after)};
    }
    for(const {motion:m,i,l:level}of base.rows){
      if(!m)continue;
      const opening=base.levels[level-1].opening;
      const origin=signature(await b.prefix(i));
      const interrupted=await b.advance(i);
      const q={i,level,origin,contact:m.contact,targets:m.placed.filter(t=>m.sites.includes(t)).length};
      if(interrupted.levelsCompleted<level&&interrupted.canUndo){
        const before=signature(await b.call({action:'undo'}));
        q.undo={before,exact:before===origin};
        if(q.undo.exact)q.undo.continuation=await finish(i,i);
      }
      if(q.targets&&!rows.some(t=>t.level===level&&t.reset)&&interrupted.levelsCompleted<level){
        await b.prefix(i+1);
        const before=signature(await b.call({action:'reset'}));
        q.reset={before,exact:before===b.expected(opening)};
        if(q.reset.exact)q.reset.continuation=await finish(i,opening);
      }
      await b.prefix(i);
      q.omitted=await finish(i,i+1);
      rows.push(q);
    }
    return {source:r.hash,rows,costs:b.costs};
  }finally{h.close()}
}
if(import.meta.main&&process.argv[2]==='--replay'){
  const v=await challenges(reference('SKBN'));
  save(article,v);
  for(const [k,a]of Object.entries(Object.groupBy(v.rows,t=>t.level)))
    console.log(k,a.length,a.filter(t=>t.undo?.continuation?.credit).length,a.filter(t=>t.omitted.credit).length,
      a.filter(t=>t.reset?.continuation?.credit).length);
  console.log(v.costs);
}

export function recoveryEvidence(){
  const data=read(article),ledger=read(evidence+'U211c/decisions/SKBN.json.gz');
  const base=read(original);
  assert.equal(data.source,ledger.head.origin);
  assert.equal(base.source,data.source);
  assert.equal(base.proof,digest([base.levels,base.rows]));
  const rows=base.rows.filter(t=>t.motion);
  assert.equal(rows.length,data.rows.length);
  let undo=0,reset=0,omitted=0,walks=0,physical=0,switches=0;
  for(const [k,t]of data.rows.entries()){
    const {proposal:p,observation:o}=ledger.events[t.i],{motion:m}=rows[k];
    assert.equal(t.i,rows[k].i);
    assert.equal(p.before,t.origin);assert.equal(p.level,t.level);
    assert.equal(p.facts.contacts,t.contact);assert.equal(m.contact,t.contact);
    assert.deepEqual(p.facts.next,[m.after,m.placed]);assert.equal(p.facts.preferred,m.d);
    assert(o.detail.alternatives.every(t=>t.push));physical+=o.detail.alternatives.length;
    if(!t.contact)walks++;
    if(p.facts.roleChanges.switches)switches++;
    const check=(r,from)=>{
      assert(r.exact&&r.continuation?.same&&r.continuation.credit);
      assert.equal(r.before,ledger.events[from].proposal.before);
      const to=ledger.summary.ends[t.level-1];
      const hashes=ledger.events.slice(from,to).map(x=>x.observation.after);
      assert.equal(r.continuation.proof,digest(hashes));
      assert.equal(r.continuation.count,to-from);
    };
    if(t.undo){check(t.undo,t.i);undo++}
    if(t.reset){check(t.reset,base.levels[t.level-1].opening);reset++}
    if(t.omitted.credit)omitted++;
  }
  const pairs=read(evidence+'U212r-paired.json.gz').map(({row,decisions})=>{
    const shown=decisions.flatMap(t=>t?.modeling?.question??[]);
    const used=shown.flatMap(t=>t.dependent?.uses??[]);
    const rechecked=shown.flatMap(t=>t.dependent?.reentry??[]);
    return {view:row.view,won:row.won,steps:row.steps.length,
      expanded:shown.reduce((n,t)=>n+(t.expansion??0),0),uses:used.length,
      switched:used.filter(t=>t.switches).length,attempted:rechecked.length,
      accepted:rechecked.filter(t=>t.verified&&t.used).length};
  });
  return {source:data.source,proof:ledger.summary.proof,repairs:digest(data),
    undo,reset,omitted,walks,physical,switches,trials:rows.length,paid:data.costs.paid,pairs};
}
