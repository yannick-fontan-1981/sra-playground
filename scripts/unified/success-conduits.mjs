// Causal checks on a successful trace. Replay the entire projected
// course through public commands. Re-enter from level one for every
// intervention. The only measure of a receiver is a visible change.
import assert from 'node:assert/strict';
import {dispatcher} from '../hid/native.mjs';
import {scan,midpoint} from '../../src/gsa/factors/scene.mjs';
import {sources,compile,read as measured} from '../../src/gsa/factors/topology.mjs';
import {assign,evidence as history,different} from '../../src/gsa/factors/interventions.mjs';
import {bench} from './interventions.mjs';
import {read,save,digest,evidence} from './harness.mjs';
const base=evidence+'U211x-';
const get=(t,k)=>t.decisions[k].modeling.question.assignment;
const pick=data=>data.find(t=>t.row.view==='native'&&!t.row.policy.includes('without'));
const groups=t=>Object.values(Object.groupBy(t.row.steps.map((_,i)=>i),j=>t.row.steps[j].level));
const plan=q=>q.conduits?.forecast??q.path;
function direct(q){
  const h=history();h.forms.set('assignment',['filtered']);
  return assign(q,q.state,h,{noBridge:true}).path;
}

async function capture(t){
  const {row:r}=t,host=dispatcher(r.seed),b=bench(host,r);
  const results=[];
  try{
    for(const [first]of groups(t)){
      const q=get(t,first),start=await b.prefix(first);
      const links=sources(scan(start.frame));
      assert.equal(links.length,1);
      const spec=compile(links[0]);
      assert.deepEqual(spec.needs,q.needs);
      assert.deepEqual(spec.points,q.points);
      const observed=s=>measured(scan(s.frame),spec);
      const credit=s=>s.levelsCompleted>start.levelsCompleted;
      const execute=a=>{
        const [x,y]=a.select==null?spec.points[a.variable]:midpoint(spec.controls[spec.alphabet.indexOf(a.select)]);
        return b.call({action:6,point:{x,y}});
      };
      const trial=async(path,omit=-1)=>{
        let s=await b.prefix(first),data=[];
        for(const [i,a]of path.entries())if(i!==omit){
          s=await execute(a);
          const won=credit(s);
          data.push({i,won,after:!won?observed(s):undefined});
          if(won)break;
        }
        return data;
      };
      const tasks=plan(q),witness=await trial(tasks),ref=direct(q);
      const row={first,witness,direct:await trial(ref),omissions:[],blocked:[]};
      const proof=q.conduits?.proof;
      if(proof){
        for(const cut of proof.loans)
          row.omissions.push({at:cut.at,results:await trial(tasks,cut.at)});
        for(const station of proof.stations)for(const {medium}of station.via){
          const visit=async()=>{
            let s=await b.prefix(first);
            for(const a of tasks.slice(0,station.at))s=await execute(a);
            return observed(s);
          };
          const before=await visit();
          const possible=spec.alphabet.filter(x=>!before.values.includes(x)).concat(spec.alphabet);
          let control;
          for(const value of new Set(possible)){
            if(value===before.values[medium]||value===before.active)continue;
            await execute({select:value});
            const changed=await execute({variable:medium});
            if(credit(changed))break;
            const now=observed(changed);
            if(now&&now.values[medium]===value&&different(before.values,now.values).length===1){
              const restored=observed(await execute({select:before.active}));
              const result=await execute(tasks[station.at]);
              control={value,before,mutated:restored,observed:credit(result)?null:observed(result)};
              break;
            }
            await visit();
          }
          row.blocked.push({at:station.at,medium,control});
        }
      }
      results.push(row);
      console.log(first,witness.length,row.direct.length,row.omissions.length,row.blocked.length,b.costs.paid);
    }
    return {source:r.hash,costs:b.costs,results};
  }finally{host.close()}
}
if(import.meta.main&&process.argv[2]==='--capture'){
  const output=await capture(pick(read(base+'paired.json.gz')));
  save(base+'effects.json.gz',output);
}

export function inspectLinks(data,capture){
  const t=pick(data);
  assert.equal(t.row.hash,capture.source);assert.equal(t.row.hash,digest(t.row.steps));
  assert.equal(digest(t.decisions),t.row.audit);
  const report={payments:capture.costs.paid,prices:[],receivers:0,selective:0,tests:[],omissions:[]};
  assert.equal(capture.results.length,t.row.levels);
  for(const [i,[first]]of groups(t).entries()){
    const q=get(t,first),p=plan(q),result=capture.results[i];
    assert.equal(first,result.first);
    const causal=q.conduits;
    const verify=(steps,record)=>{
      assert.equal(steps.length,record.length);
      assert(record.at(-1).won);
      let z=q.state;
      for(const [k,a]of steps.entries()){
        const w=record[k];
        assert.equal(w.i,k);
        if(a.select!=null)z={...z,active:a.select};
        else{
          assert.equal(a.value,z.active);
          z={...z,values:z.values.map((v,i)=>a.mask.includes(i)?a.value:v)};
        }
        if(!w.won)assert.deepEqual(w.after,z);
        else assert.deepEqual(z.values,q.needs);
      }
    };
    const straight=direct(q);
    verify(straight,result.direct);verify(p,result.witness);
    report.prices.push([straight.length,causal?.prior,p.length]);
    if(!causal?.proof)continue;
    const {loans,stations}=causal.proof;
    assert.equal(result.omissions.length,loans.length);
    for(const loan of loans){
      const steps=result.omissions.find(x=>x.at===loan.at).results;
      assert(loan.restored&&loan.repairs.every(t=>t>loan.at));
      const end=steps.at(-1);assert(!end.won);
      const missing=different(q.needs,end.after.values);
      assert.deepEqual(missing,loan.omitted);
      report.omissions.push({at:loan.at,repairs:loan.repairs,missing});
    }
    assert.equal(result.blocked.length,stations.flatMap(s=>s.via).length);
    for(const v of result.blocked){
      const m=stations.find(x=>x.at===v.at);
      const before=result.witness[v.at-1].after;
      const after=result.witness[v.at].after;
      assert.deepEqual(different(before.values,after.values),m.changed);
      const via=m.via.find(x=>x.medium===v.medium);
      assert(!m.changed.includes(v.medium));
      let control=v.control,prior=false;
      if(!control){
        // A direct edit can have several recipients. Use an earlier
        // omission only when the full state at this intervention agrees
        // except at this mediator, with the same setting and exposure.
        for(const omission of result.omissions){
          const state=i=>omission.results.find(t=>t.i===i)?.after;
          const mutated=state(v.at-1);
          if(!mutated||mutated.active!==before.active||
            !sameOnly(before,mutated,v.medium))continue;
          control={before,mutated,observed:state(v.at)};prior=true;break;
        }
      }
      assert(control?.observed);
      assert.deepEqual(control.before,before);
      assert.equal(control.mutated.active,before.active);
      assert(sameOnly(before,control.mutated,v.medium));
      const changes=different(control.mutated.values,control.observed.values);
      assert.deepEqual(changes,m.changed.filter(k=>!via.lost.includes(k)));
      report.receivers+=m.changed.length;report.selective+=via.lost.length;
      report.tests.push({at:v.at,medium:v.medium,prior,expected:m.changed,changes,lost:via.lost});
    }
  }
  return {...report,proof:digest(capture)};
}
function sameOnly(a,b,j){
  const diff=different(a.values,b.values);
  return diff.length===1&&diff[0]===j;
}
export function links(){
  return inspectLinks(...['paired','effects'].map(t=>read(base+t+'.json.gz')));
}
if(import.meta.main&&process.argv[2]!=='--capture'){
  const summary=links();
  if(process.argv[2]==='--write')save(base+'links.json',summary);
  else{assert.equal(process.argv[2],'--check');assert.deepEqual(summary,read(base+'links.json'))}
  console.log(JSON.stringify(summary));
}
