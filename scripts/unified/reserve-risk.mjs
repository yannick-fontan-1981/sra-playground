import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {digest,read,save,evidence} from './harness.mjs';
import {trial} from './reserve-comparison.mjs';
import {schedules,minimum,distinguishable,reserveWorld} from './reserve-world.mjs';

export const variants={
  current:{},preserved:{protect:true},direct:{protect:true,direct:true},
  watch:{protect:true,watchProtection:true},
  noRefusal:{protect:true,ignoreRefusal:true},
  noSchedule:{protect:true,withdraw:['mobilization.protection.funding']},
  noVeto:{protect:true,withdraw:['mobilization.protection.veto']},
  both:{protect:true,symmetric:true},cold:{protect:true,cold:true},permuted:{protect:true,permute:true},
  simple:{placeFirst:true,similar:true,cold:true},frozen:{protect:true,frozen:true}
};
const names=Object.keys(variants);
const twin=['conditional','finite','refusal','opposite'];
const count=(list,f)=>list.reduce((s,t)=>s+Number(f(t)),0);
const project=t=>t.journal.map(v=>v.review);
const summary=t=>({won:t.metrics.won,gestures:t.metrics.commands,hash:digest(t.commands),
  observed:digest(project(t)),denials:t.metrics.blocked});
const pct=(t,p)=>t.toSorted((a,b)=>a-b)[Math.ceil(p*t.length)-1];

export function examineRisk(){
  const cpu=process.cpuUsage(),existing=read(evidence+'U690c-reserve.json.gz');
  const seen=schedules();
  const extra=seen.filter(t=>t.law==='refusal').map(t=>({...t,law:'opposite'}));
  const records=[],bills=Object.fromEntries(names.map(k=>[k,[]])),common=new Map();
  const streams={};
  for(const [base,spec]of [...seen,...extra].entries()){
    const shortest=minimum(spec);
    const group=digest({...spec,law:undefined});
    if(!common.has(group))common.set(group,distinguishable(spec,twin));
    for(let v=0;v<4;v++){
      const row={base,v,spec,shortest,group,guarantee:common.get(group).guarantee,arms:{}};
      const offset=records.length%names.length;
      for(const k of names.slice(offset).concat(names.slice(0,offset))){
        const r=trial(spec,v,variants[k]);
        bills[k].push(...r.bills);
        assert(r.metrics.branches<=32&&r.metrics.cost<=256);
        const run=summary(r);
        if(base<seen.length&&k==='current')
          assert.deepEqual(run,summary(existing.rows.find(t=>t.base===base&&t.v===v).learned));
        if(run.won)assert(run.gestures>=shortest);
        const id=digest(r.journal);
        streams[id]=r.journal;
        row.arms[k]={...run,id};
      }
      records.push(row);
    }
  }
  const clocks={};
  for(const [k,ticks]of Object.entries(bills)){
    const a=ticks.map(t=>t.total),b=ticks.map(t=>Math.max(0,t.total-t.reading-t.projection));
    clocks[k]=[a.length,...[a,b].flatMap(t=>[pct(t,.5),pct(t,.95),Math.max(...t)])];
  }
  return {records,streams,clocks,cpu:process.cpuUsage(cpu)};
}

export function verifyRisk(report){
  const {records,streams}=report;
  assert.equal(records.length,192);
  assert.equal(new Set(records.map(t=>t.base+'-'+t.v)).size,192);
  const openings=new Map();
  for(const r of records){
    const id=r.group+'/'+r.v;
    for(const [arm,result]of Object.entries(r.arms)){
      const track=streams[result.id];
      assert.equal(digest(track),result.id);
      const w=reserveWorld(r.spec,r.v);
      if(!openings.has(id))openings.set(id,w.opening);
      assert.equal(w.opening,openings.get(id));
      let credit=false;
      const commands=[];
      for(const t of track){
        assert(!credit);
        assert.equal(digest(t.prior),t.seal);
        assert.equal(t.prior.start,digest(w.draw()));
        if(t.stop)break;
        const outcome=w.send(t.prior.command);
        assert.equal(t.after,digest(outcome));
        credit=outcome.credit;
        commands.push(t.prior.command);
      }
      assert.equal(result.won,credit);
      assert.equal(result.hash,digest(commands));
      assert.equal(result.observed,digest(track.map(t=>t.review)));
      assert.equal(result.gestures,commands.length);
      if(arm==='direct'){
        assert.equal(result.hash,r.arms.preserved.hash);
        assert.equal(result.observed,r.arms.preserved.observed);
      }
      if(['watch','noVeto','noSchedule'].includes(arm))assert.equal(result.hash,r.arms.current.hash);
    }
  }
  return Object.fromEntries(names.map(k=>{
    const a=records.filter(t=>t.spec.law!=='opposite'),b=records.filter(t=>t.spec.law==='opposite');
    return [k,[a,b].map(list=>[count(list,t=>t.arms[k].won),count(list,t=>t.arms[k].gestures),
      count(list,t=>t.arms[k].won&&!t.arms.current.won),count(list,t=>!t.arms[k].won&&t.arms.current.won)])];
  }));
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const path=evidence+'U690e-protection.json.gz';
  const results=JSON.parse(JSON.stringify(examineRisk()));
  const table=verifyRisk(results);
  if(process.argv.includes('--write'))save(path,results);
  assert.equal(digest(read(path).records),digest(results.records));
  for(const [k,v]of Object.entries(table))console.log(k,v[0].join(' '),v[1].join(' '));
}

// Post-evaluation examiner. On a fixed equivalence class, maximizing
// successes is equivalent to finding a largest subset admitting one
// contingent plan. The solver knows the action semantics, not the selected law.
export function maximumJoint(spec){
  const all=distinguishable(spec,twin),valid=all.laws;
  if(all.guarantee)return {individual:valid.length,public:valid.length};
  let best=0;
  for(let mask=1;mask<2**valid.length;mask++){
    const choices=valid.filter((_,i)=>(mask>>i)&1);
    if(choices.length>best&&distinguishable(spec,choices).guarantee)best=choices.length;
  }
  return {individual:valid.length,public:best};
}
