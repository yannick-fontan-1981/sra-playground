import assert from 'node:assert/strict';
import {join} from 'node:path';
import {read,save,digest,evidence} from './harness.mjs';
import {inspect} from './panel.mjs';
import {dispatcher} from '../hid/native.mjs';
import {bench,signature} from './interventions.mjs';
import {displayPrefix,pose,observation} from './teaching-views.mjs';
import {seeBoard} from '../../src/gsa/symbolic-display.mjs';
import {supportedOrder} from '../../src/gsa/factors/schedules.mjs';
import {equalFace} from '../../src/gsa/symbolic-transitions.mjs';

const offer=t=>t?.modeling?.question?.calculation?.schedule;
export function forecasts(decisions){
  return decisions.flatMap((d,i)=>{
    const q=offer(d);
    if(!q)return [];
    return [{i,group:q.shared,preferred:q.preferred??[],expanded:q.expanded,
      ambiguous:q.conflicts,conditional:q.conditional,choices:q.results,scope:q.scope,contribution:q.gain}];
  });
}

// Try both orders from an identical origin. Record the actual service
// and terminal events independently from the time predicted by the pilot.
export async function replaySchedules(row,decisions){
  const h=dispatcher(row.seed),b=bench(h,row),trials=[];
  try{
    for(const q of forecasts(decisions)){
      const {i}=q,level=row.steps[i].level,calculation=decisions[i].modeling.question.calculation;
      const choices=q.choices.filter(t=>t.commands?.length);
      if(!choices.length)continue;
      const start=row.steps.findIndex(t=>t.level===level);
      let {state:s,m}=await displayPrefix(b,row,start);
      const opening=signature(s),attempts=[];
      for(const [index,t] of choices.entries()){
        if(index){
          s=await b.call({action:'reset'});b.costs.reset++;
          if(signature(s)!==opening)s=await b.prefix(start);
        }
        for(let j=start;j<i;j++)s=await b.advance(j);
        const before=signature(s),steps=[];
        let prev=seeBoard(m,s.frame);
        for(const action of t.commands){
          if(s.state!=='NOT_FINISHED'||!s.availableActionIds.includes(action))break;
          s=await b.call({action});
          const credit=s.levelsCompleted>=level;
          const v=credit?undefined:seeBoard(m,s.frame);
          steps.push({action,credit,after:signature(s),...v&&{at:pose(m,s),quantity:v.quantity,property:observation(s,{target:calculation.display}),
            changed:!equalFace(prev.face,v.face),reached:prev.tiles[v.pos]?.type,
            demand:prev.tiles[v.pos]?.type==='goal'?pose(m,s):undefined}});
          if(credit||!v)break;
          prev=v;
        }
        const scaled=steps.filter(t=>t.changed).length;
        attempts.push({before,first:t.first,predicted:t.cost,credit:!!steps.at(-1)?.credit,
          changes:scaled,actual:steps.length,steps});
        if(s.levelsCompleted>=level&&index+1<choices.length)s=await b.prefix(start);
      }
      trials.push({i,level,attempts,preferred:q.preferred});
    }
    return {code:row.code,audit:row.audit,trials,costs:b.costs};
  }finally{h.close()}
}
if(import.meta.main&&process.argv[2]==='--replay'){
  const tag=process.argv[4]??'U213i',name=process.argv[5]??'receivers';
  const dir=join(process.argv[3],'native','counted-factored'+name);
  const rows=[];
  for(const code of ['LS19','LS20']){
    const raw=read(join(dir,code+'.json.gz')),row=inspect(raw,read(join(dir,'panel.json.gz')).manifest);
    const r=await replaySchedules(row,raw.receipt.unified.decisions);
    rows.push(r);
    console.log(code,r.costs,r.trials.map(t=>[t.i,t.attempts.map(a=>[a.predicted,a.credit,a.changes].join('/')).join(',')]));
  }
  save(evidence+tag+'-repairs.json.gz',rows);
}

// Check costs against physical level credit. Replaying only the successful
// alternatives would miss a false forecast under another moving instrument.
export function verifyOrders(paired,paid){
  return paid.map(m=>{
    const p=paired.find(t=>t.row.code===m.code&&t.row.view==='native'&&t.row.audit===m.audit);
    assert(p);
    const attempts=forecasts(p.decisions).filter(q=>q.choices.some(t=>t.commands?.length));
    assert.deepEqual(m.trials.map(t=>t.i),attempts.map(t=>t.i));
    const orders=m.trials.map(q=>{
      const {i}=q,calc=offer(p.decisions[i]);
      const assigned=calc.results.filter(t=>t.commands?.length);
      assert.deepEqual(assigned.map(t=>t.first),q.attempts.map(t=>t.first));
      assert.deepEqual(q.preferred,calc.preferred??[]);
      const paths=q.attempts.map((trial,j)=>{
        const path=assigned[j];
        const {steps,actual,changes,credit}=trial;
        assert.equal(trial.before,i?p.row.steps[i-1].after:p.row.opening);
        assert.equal(path.cost,trial.predicted);
        assert.equal(actual,steps.length);
        assert.equal(credit,steps.at(-1)?.credit===true);
        assert.deepEqual(steps.map(v=>v.action),path.commands.slice(0,actual));
        assert.equal(changes,steps.filter(t=>t.changed).length);
        const difference=steps.findIndex((t,k)=>{
          const v=path.forecast[k];
          return t.credit?k!==path.cost-1:
            !t.at||String(t.at)!==String(v.p)||v.amount!=null&&v.amount!==t.quantity||
            !t.property.includes(v.property)||v.changed!==t.changed;
        });
        const hit=path.events[0].i;
        const intermediate=!!(steps[hit]?.demand&&!steps[hit].credit);
        const revised=steps.slice(hit+1).some(t=>t.changed);
        const accurate=credit&&actual===path.cost&&difference<0&&intermediate&&revised;
        return {first:path.first,cost:path.cost,intermediate,revised,changes,difference,accurate,credit};
      });
      return {i,level:q.level,complete:calc.proved,supported:supportedOrder(calc),
        compared:q.attempts.length===calc.shared.length,paths};
    });
    return {code:m.code,costs:m.costs,orders};
  });
}
export function scheduleEvidence(){
  const load=tag=>{
    const p=evidence+tag+'-paired.json',report=read(p),results=read(p+'.gz');
    assert.equal(report.chain,digest(results));
    for(const t of results){
      assert.equal(t.row.hash,t.proof.hash);
      assert.equal(t.row.audit,digest(t.decisions));
    }
    return {report,results};
  };
  const {report,results}=load('U213k');
  const paid=read(evidence+'U213k-repairs.json.gz');
  const physical=verifyOrders(results,paid);
  const views=results.map(t=>{
    const offers=forecasts(t.decisions);
    const pairs=offers.filter(q=>q.scope==='measured reserve'&&q.choices.length>1&&
      q.choices.every(a=>a.commands?.length));
    return {view:t.row.view,code:t.row.code,policy:t.row.policy,finished:t.proof.won===t.row.levels,
      comparisons:pairs.length,investigated:offers.length};
  });
  return {chain:report.chain,controls:digest(paid),views,physical};
}
