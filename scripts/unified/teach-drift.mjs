// A residual displacement is learnt from the selected command alone.
// Test the next prediction both on that trajectory and on alternatives
// issued from exactly its pre-action public observation.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {mentors} from './distill-records.mjs';
import {readProbes,candidate} from './precedence-probes.mjs';
import {digest,read,save,evidence} from './harness.mjs';
import {present} from './teach-permission.mjs';
import {episode,assimilate} from '../../src/gsa/factors/effects.mjs';
import {ground} from '../../src/gsa/factors/relations.mjs';
import {key,move,taxicab,displacements} from '../../src/gsa/factors/scene.mjs';
import {carriers,destination} from '../../src/gsa/factors/carrier.mjs';
import {Drift,proposal,borders} from '../../src/gsa/factors/drift.mjs';
import {transition} from '../../src/gsa/factors/changes.mjs';

export function trace(dir,m,scale=0){
  const forward=readProbes(dir,m),repeat=readProbes(dir,m,'repeat');
  const {events}=forward.source;
  const other=[forward,repeat].map(t=>new Map(t.rows.map(r=>[r.index,r])));
  const view=present(scale),model=new Drift(),single=new Drift({single:true}),constant=new Drift({constant:true});
  const rows=[],learned=[];
  let world=episode(),shapes=new Map(),s;
  const spatial=events.some(x=>x.menu.some(move));
  for(const [i,x] of events.entries()){
    if(x.credit||!Number.isInteger(x.d)){
      s=undefined;world=episode();shapes=new Map();continue;
    }
    if(!spatial)continue;
    s??=view.parse(x.frame,x.w);
    const n=view.parse(events[i+1].frame,x.w),c=view.control(x),groups=carriers(ground(world,s).bodies,shapes);
    const event=transition(s,c,n,i);
    const seen=new Set();
    const test=(j,after)=>{
      const k=view.control(events[j]);
      if(!move(k.d)||seen.has(k.d))return;
      seen.add(k.d);
      let delta;
      for(const g of groups){
        const q=proposal(g,k);
        if(!borders(s,g,q).length)continue;
        const prediction=model.projector(s,g)(q);
        const repetition=constant.projector(s,g)(q);
        const broader=single.projector(s,g)(q);
        delta??=after();
        const fixed=g.parts.every(t=>delta.fixed.has(t.signature));
        const actual=fixed?g.center:destination(g,delta);
        const witness=digest(g.parts.map(t=>view.witness(s,t)).sort());
        const judge=p=>actual?key(p?.to??q)===key(actual):null;
        rows.push({i,j,witness,applied:!!prediction,byDistance:!!repetition,byOne:!!broader,
          ...(prediction&&{from:prediction.ref,contrasted:prediction.discriminating}),
          ...repetition&&{previous:repetition.ref},stayed:fixed,ordinary:judge(),
          deviation:actual?taxicab(q,actual)/g.rate:null,space:judge(prediction),single:judge(broader),length:judge(repetition)});
      }
    };
    test(i,()=>event.delta);
    for(const [k,records] of other.entries()){
      const r=records.get(i);
      if(!r||r.credit)continue;
      test(candidate(events,i,k?'repeat':'precedence'),()=>displacements(s,view.parse(r.frame,x.w)));
    }
    const reports=model.observe(s,groups,c,event,i);
    constant.observe(s,groups,c,event,i);
    single.observe(s,groups,c,event,i);
    if(reports.length)learned.push({i,distances:reports.map(t=>t.distance)});
    assimilate(world,s,c,n,i,event);
    s=n;
  }
  return {hash:m.hash,controls:[forward.proof,repeat.proof],proof:digest({rows,learned}),rows,learned};
}

export function breakdown(records){
  const rows=Object.values(records).flatMap(t=>t.rows);
  const summary={
    observations:rows.length,
    induced:Object.entries(records).filter(([,r])=>r.learned.length).map(([c,v])=>[c,v.learned.length]),
    effect:Object.entries(records).filter(([,r])=>r.rows.some(x=>x.applied)).map(([c])=>c)
  };
  for(const [k,select] of Object.entries({
    selected:t=>t.i===t.j,alternative:t=>t.i!==t.j,contested:t=>t.contrasted
  })){
    const trials=rows.filter(t=>(t.applied||t.byDistance||t.byOne)&&select(t));
    const scored=trials.filter(t=>t.space!=null);
    summary[k]={trials:trials.length,measured:scored.length,applied:scored.filter(t=>t.applied).length,
      single:scored.filter(t=>t.single).length,
      ordinary:scored.filter(t=>t.ordinary).length,space:scored.filter(t=>t.space).length,
      length:scored.filter(t=>t.length).length,gained:scored.filter(t=>t.space&&!t.ordinary).length,
      lost:scored.filter(t=>!t.space&&t.ordinary).length};
  }
  return summary;
}
const file=evidence+'U94-drift.json.gz';
// Compare actual predictions on the same physical witnesses. A difference
// in the total number of possible strip encounters must not silently
// change this conditional test.
export function compareViews(archive){
  const selected=v=>Object.entries(v.records).flatMap(([code,t])=>
    t.rows.filter(x=>x.applied||x.byDistance||x.byOne).map(x=>JSON.stringify([
      code,x.i,x.j,x.witness,x.applied,x.byDistance,x.byOne,x.from,x.previous,
      x.ordinary,x.space,x.single,x.length,x.contrasted
    ]))).sort();
  const base=selected(archive[0]);
  for(const t of archive.slice(1))assert.deepEqual(selected(t),base);
  return base.length;
}
export function audit(archive){
  assert.equal(archive.length,3);
  compareViews(archive);
  for(const r of archive){
    assert.equal(Object.keys(r.records).length,mentors.length);
    for(const m of mentors){
      const {hash,controls,rows,proof,learned}=r.records[m.code];
      assert.equal(hash,m.hash);
      assert.deepEqual(controls,archive[0].records[m.code].controls);
      assert.equal(digest({rows,learned}),proof);
      const known=new Set(learned.map(t=>t.i));
      const keys=new Set();
      for(const e of rows){
        const {i,j,witness}=e,id=[i,j,witness].join('/');
        assert(!keys.has(id));keys.add(id);
        assert(Math.abs(i-j)<=1&&m.steps[i].level===m.steps[j].level);
        assert(move(m.steps[j].action));
        if(e.applied)assert(e.from<i&&known.has(e.from));
        else assert.equal(e.ordinary,e.space);
        if(!e.byOne)assert.equal(e.ordinary,e.single);
        if(e.byDistance)assert(e.previous<i&&known.has(e.previous));
        else assert.equal(e.ordinary,e.length);
      }
    }
    assert.deepEqual(breakdown(r.records),r.summary);
  }
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [dir,out=file]=process.argv.slice(2),show=dir==='--show';
  const archive=show?read(out):[0,1,2].map(scale=>{
    const records=Object.fromEntries(mentors.map(m=>[m.code,trace(dir,m,scale)]));
    return {records,summary:breakdown(records)};
  });
  audit(archive);
  if(!show)save(out,archive);
  for(const a of archive)console.log(a.summary);
}
