// Follow each proposed explanation in time. Verify provenance against
// earlier decisions and check the actual suffix against the proposed
// path. An unknown property on that suffix is explicitly exploratory.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {join} from 'node:path';
import {read,save,digest,sum} from './harness.mjs';
import {collect} from './factored-results.mjs';
import {compare} from './plan-results.mjs';

const tally=()=>({yes:0,no:0,unknown:0});
function record(table,verdict){
  table[verdict==null?'unknown':verdict?'yes':'no']++;
}
function fact(d,relation){
  const q=d.modeling.question;
  const i=q.hypotheses.findIndex(x=>x.relation===relation);
  assert(i>=0);
  const r=d.modelReceipt.observed[i];
  assert.equal(q.hypotheses[i].id,r.id);
  const hit=r.actual==null?null:JSON.stringify(r.actual)===JSON.stringify(q.hypotheses[i].expect);
  assert.equal(hit,r.matched);
  return hit;
}
export function verify(row,decisions){
  const {steps,won}=row;
  assert.equal(steps.length,decisions.length);
  const seen=new Map(),laws=new Map(),established=new Set(),shifts=new Map();
  const paths=[],teaching=[],learned=new Set();
  const events={landing:tally(),recharge:tally(),change:tally(),steady:tally(),entry:tally(),expense:tally()};
  let inherited=0,renewed=0,votes=0;
  const composition={guided:0,continuations:0,methods:{},unknown:0};
  const timing={tracked:0,intercepts:0,landed:tally(),changed:tally(),preserved:0,partial:tally(),continuing:tally()};
  for(const [i,d]of decisions.entries()){
    const {level}=steps[i],t=d.modelReceipt?.accord;
    const credit=level<=won&&steps[i+1]?.level!==level;
    const q=d.modeling?.question,r=q?.calculation;
    if(r){
      const {law,ref,kind,length,provisions,contacts,shifts:travel}=r;
      assert.equal(length,q.steps.length);
      assert.equal(q.relation,'transformation');
      assert.equal(r.aligned,r.before===r.want);
      assert.equal(laws.get(law),ref);
      assert(seen.has(ref)&&seen.get(ref)<i);
      if(r.beneficiary)assert(established.has(law));
      if(steps[seen.get(ref)].level!==level)inherited++;
      else if(r.beneficiary)renewed++;
      if(r.comparison?.contribution)votes++;
      for(const group of [provisions,contacts,travel]){
        let previous=0;
        for(const item of group){
          assert(Number.isInteger(item.after)&&item.after>previous&&item.after<=length);
          previous=item.after;
        }
      }
      if(r.orbits){
        timing.tracked++;
        for(const o of r.orbits){
          const j=seen.get(o.ref);
          assert(j<i&&steps[j].level===level);
          assert(o.locations.length>=2&&o.support>=2);
        }
      }
      for(const step of contacts)if(step.meeting){
        timing.intercepts++;
        assert(r.orbits?.some(o=>o.law===step.law&&
          String(o.locations[step.after%o.locations.length])===String(step.meeting)));
        if(step.after===1){
          assert.deepEqual(r.next,step.meeting);
          record(timing.landed,fact(d,'interception'));
          record(timing.changed,fact(d,'transformation'));
        }
      }
      if(r.further&&kind==='arrival'){
        assert(r.further.length>0&&r.further.every(p=>String(p)!==String(r.target)));
        assert(r.exits.some(x=>!(x.mask&r.spent)&&x.steps<r.remaining));
        timing.preserved++;
      }
      if(r.guided)composition.guided++;
      if(r.continuation!=null){
        assert.equal(seen.get(r.continuation),i-1);
        const past=decisions[i-1].modeling.question;
        assert.equal(past.calculation.id,r.id);
        assert.equal(past.calculation.want,r.want);
        assert.equal(past.steps[1],q.steps[0]);
        composition.continuations++;
      }
      for(const step of contacts){
        if(!step.method)continue;
        assert(['seen','substitution','analogy','symmetry','test'].includes(step.method));
        assert(['paint','orient','rewrite'].includes(step.role));
        if(step.assumed){
          assert.equal(step.method,'test');
          assert.equal(step.ref,undefined);
        }else{
          assert(seen.get(step.ref)<i);
          assert.equal(laws.get(step.law),step.ref);
        }
        if(step.method==='analogy'){
          assert(step.related?.length);
          for(const ref of step.related){
            const j=seen.get(ref);
            assert(j<i);
            assert(decisions[j].modelReceipt?.accord?.learned?.some(u=>u.law===step.law));
          }
        }
        if(step.method==='test'){
          assert.equal(step.effect.length,0);
          assert(r.unresolved);
        }else assert.equal(step.effect.length,1);
        if(step.after===1){
          const h=composition.methods[step.method]??=tally();
          record(h,fact(d,'transformation'));
          if(step.assumed)composition.unknown++;
        }
      }
      for(const push of travel){
        assert(seen.get(push.ref)<i);
        assert(shifts.get(push.ref)?.has(push.relation));
      }
      if(travel[0]?.after===1){
        assert.deepEqual(r.next,travel[0].to);
        record(events.landing,fact(d,'projectedLanding'));
      }
      if(r.uptake){
        assert.equal(provisions[0].after,1);
        assert.deepEqual(r.uptake,provisions[0].p);
        const hit=fact(d,'acquiredSupply');
        if(hit)assert(t?.consumption?.arrived&&t.consumption.filled);
        record(events.recharge,hit);
      }else if(r.budget)record(events.expense,fact(d,'regularExpenditure'));
      if(r.contact){
        assert.equal(contacts[0].after,1);
        assert.equal(contacts[0].law,r.contact);
        record(events.change,fact(d,'transformation'));
      }else record(events.steady,fact(d,'transformation'));
      if(kind==='arrival'){
        if(length===1&&r.aligned){
          const proof=fact(d,'entryWithAgreement');
          assert.equal(proof,r.further?!credit:credit);
          if(r.further){
            record(timing.continuing,proof);
            record(timing.partial,fact(d,'intermediateArrival'));
          }else record(events.entry,proof);
        }
        const check=compare(steps,won,i,q.steps);
        assert(!r.unresolved||r.speculative);
        paths.push({i,level,...check,length,aligned:r.aligned,exploratory:r.unresolved,
          inherited:steps[seen.get(ref)].level!==level,contacts:contacts.length,
          provisions:provisions.length,shifts:travel.length,rushed:r.rushed});
      }
    }
    for(const ref of t?.granted??[]){
      assert(credit&&seen.has(ref)&&seen.get(ref)<i);
      const successes=decisions[seen.get(ref)].modelReceipt.accord.learned.filter(t=>t.agrees);
      assert(successes.length>0);
      for(const item of successes)established.add(item.law);
    }
    for(const u of t?.learned??[]){
      assert.equal(u.ref,d.after);
      assert.notEqual(u.from,u.to);
      laws.set(u.law,u.ref);
      learned.add(u.law);
      teaching.push({i,level,agrees:u.agrees,operations:u.op.length});
    }
    for(const u of t?.push??[]){
      assert.equal(u.ref,d.after);
      if(!shifts.has(u.ref))shifts.set(u.ref,new Set());
      shifts.get(u.ref).add(u.relation);
    }
    seen.set(d.after,i);
  }
  const best=new Map();
  for(const p of paths)if(!p.exploratory&&p.status==='verified'&&!best.has(p.level))best.set(p.level,p);
  return {code:row.code,hash:row.hash,won,events,paths,teaching,laws:learned.size,
    ...(timing.tracked||timing.preserved)&&{timing},
    established:established.size,inherited,renewed,votes,composition,best:[...best.values()]};
}
export function totals(rows){
  const used=rows.filter(r=>Object.values(r.events.steady).some(Boolean)||Object.values(r.events.change).some(Boolean));
  const best=rows.flatMap(r=>r.best),paths=rows.flatMap(r=>r.paths);
  const outcomes=Object.fromEntries(Object.keys(rows[0].events).map(k=>[k,
    Object.fromEntries(Object.keys(tally()).map(v=>[v,sum(rows,r=>r.events[k][v])]))]));
  const counts=rows.map(r=>r.composition).filter(Boolean);
  const methods=[...new Set(counts.flatMap(t=>Object.keys(t.methods)))];
  const composition={guided:sum(counts,t=>t.guided),continuations:sum(counts,t=>t.continuations),
    unknown:sum(counts,t=>t.unknown),methods:Object.fromEntries(methods.map(m=>[m,
      Object.fromEntries(Object.keys(tally()).map(k=>[k,sum(counts,t=>t.methods[m]?.[k]??0)]))]))};
  const temporal=rows.filter(r=>r.timing).map(r=>r.timing);
  const timing=Object.fromEntries(Object.keys(temporal[0]??{}).map(k=>[k,
    typeof temporal[0][k]==='number'?sum(temporal,t=>t[k]):
      Object.fromEntries(Object.keys(tally()).map(v=>[v,sum(temporal,t=>t[k][v])]))]));
  return {...temporal.length&&{timing},...counts.length&&{composition},learning:rows.filter(r=>r.laws).length,laws:sum(rows,r=>r.laws),credited:sum(rows,r=>r.established),
    used:used.map(r=>r.code),inherited:sum(rows,r=>r.inherited),renewed:sum(rows,r=>r.renewed),votes:sum(rows,r=>r.votes),
    outcomes,paths:paths.length,diverged:paths.filter(p=>p.status==='diverged').length,
    exploratory:paths.filter(p=>p.exploratory).length,verified:best.length,
    ahead:best.filter(r=>r.length>1).length,longest:Math.max(0,...best.map(r=>r.length))};
}
export function inspect(folder){
  const {manifest,proof,rows:list}=collect(folder);
  const rows=list.map(row=>verify(row,read(join(folder,row.code+'.json.gz')).receipt.unified.decisions));
  return {manifest,proof,rows,summary:totals(rows),hash:digest(rows)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [file,...sources]=process.argv.slice(2),show=sources[0]==='--show';
  const result=show?read(file):sources.map(inspect);
  for(const t of result){
    assert.equal(digest(t.rows),t.hash);
    assert.deepEqual(totals(t.rows),t.summary);
    console.log(t.manifest.policy,t.summary);
  }
  if(!show)save(file,result);
}
