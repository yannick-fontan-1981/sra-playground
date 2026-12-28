import assert from 'node:assert/strict';
import {read,digest,save,evidence} from './harness.mjs';
import {reference} from './teaching-sources.mjs';
import {decode} from './distill-records.mjs';
import {dispatcher} from '../hid/native.mjs';
import {bench,signature} from './interventions.mjs';
import {field} from './graduate-sites.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {expectations,forecastVisit,checkVisit} from '../../src/gsa/factors/itinerary-feedback.mjs';
import {redirect} from '../../src/gsa/factors/courses.mjs';
import {coveragePrice,priceSummary} from '../../src/gsa/factors/visit-costs.mjs';
const link=evidence+'U212s-connectors.json.gz';
export function visitsFor(code){
  const t=read(evidence+'U150a-sites.json.gz').cases.find(t=>t.code===code);
  assert.equal(digest([t.levels,t.experiments]),t.proof);
  return t;
}

export function* diversions({source,trace},bank){
  assert.equal(bank.source,source.hash);
  let model,expected;
  for(const [i,row]of bank.experiments.entries()){
    const o=trace.events[i],s=scan(decode(o.frame,o.w));
    if(!i||trace.events[i-1].credit){
      model=field(s);
      expected=expectations(s,model,model.required.length-1);
    }
    const steps=model.edges[expected.path.at(-1)];
    const selected=steps[row.selected],t=row.trials[row.selected];
    assert.equal(t.result,source.steps[i].after);
    const left=expected.meters.length===1?expected.meters[0].left:undefined;
    const missing=model.required.length-expected.table.seen.size;
    // Small remaining sets make it possible to check the *entire*
    // residual graph including revisits after an experimental action.
    if(missing<=8&&left!=null){
      for(const step of steps){
        const j=step.factor,u=row.trials[j];
        if(j===row.selected||u.credit)continue;
        const p={product:model,expected:structuredClone(expected),confirmed:expected.path.length-1};
        const n=scan(decode(u.frame,o.w));
        const price=redirect(p,s,n,step.command,left-1,u.result);
        assert(price);
        yield {i,j,level:row.level,price,history:p.expected.path,available:left-1,missing,
          effect:u.result,commands:p.steps?.map(t=>t.factor),model};
      }
    }
    if(!t.credit){
      const feedback=checkVisit(scan(decode(t.frame,o.w)),expected,forecastVisit(s,expected,selected),selected,true);
      assert(feedback.compatible);
    }
  }
}
export async function retestCourses(w){
  const bank=visitsFor(w.source.code),h=dispatcher(w.source.seed),b=bench(h,w.source);
  const rows=[];
  try{
    for(const {model,...q} of diversions(w,bank)){
      if(!q.commands){rows.push(q);continue}
      const {commands}=bank.levels[q.level-1];
      let current=await b.prefix(q.i);
      const events=[];
      for(const j of [q.j,...q.commands]){
        current=await b.call(commands[j]);
        events.push({result:signature(current),credit:current.levelsCompleted>=q.level});
        if(current.levelsCompleted>=q.level)break;
      }
      assert.equal(events[0].result,q.effect);
      rows.push({...q,events});
    }
    return {origin:bank.source,bank:bank.proof,rows,paid:b.costs.paid};
  }finally{h.close()}
}
if(import.meta.main&&process.argv[2]==='--replay'){
  const q=await retestCourses(reference('COMB'));
  save(link,q);
  for(const [l,rows]of Object.entries(Object.groupBy(q.rows,t=>t.level)))
    console.log(l,rows.length,rows.filter(t=>t.price.connectors).length,rows.filter(t=>t.events?.at(-1)?.credit).length);
  console.log(q.paid);
}

export function connectorEvidence(){
  const q=read(link),bank=visitsFor('COMB');
  assert.equal(q.origin,bank.source);assert.equal(q.bank,bank.proof);
  const ledger=read(evidence+'U211c/decisions/COMB.json.gz');
  assert.equal(ledger.head.origin,q.origin);
  let alternatives=0;
  for(const {observation:o}of ledger.events){
    for(const v of o.detail.controls){assert(v.agreed);alternatives++}
  }
  const prices=[];
  let tests=0,extra=0;
  const inputs=reference('COMB');
  for(const {model,...request} of diversions(inputs,bank)){
    const {events,...stored}=q.rows[tests++];
    assert.deepEqual(stored,request);
    const {history,commands,available,price}=request;
    const fewer=coveragePrice(model,history,{remaining:price.cost-1,limit:5000});
    assert.equal(fewer.feasible,false);
    const unrestricted=coveragePrice(model,history,{limit:5000});
    assert(unrestricted.feasible&&unrestricted.exact);
    assert.deepEqual(commands,unrestricted.path.map(t=>t.factor));
    assert.equal(digest(priceSummary(unrestricted)),digest(price));
    assert(available>=price.cost&&events.length===commands.length+1);
    assert.equal(events[0].result,request.effect);
    assert(events.at(-1).credit&&events.slice(0,-1).every(t=>!t.credit));
    prices[price.connectors]=(prices[price.connectors]??0)+1;
    extra+=price.connectors;
  }
  assert.equal(tests,q.rows.length);
  const pairs=read(evidence+'U212s-paired.json.gz').map(({row,decisions})=>{
    const courses=decisions.flatMap(t=>t.modeling?.question?.course??[]);
    const reuse=courses.filter(t=>!t.confirmed&&t.construction?.reused).map(t=>t.construction.reused);
    return {view:row.view,steps:row.steps.length,won:row.won,uses:courses.filter(t=>t.price?.exact).length,reuse};
  });
  return {source:q.origin,proof:ledger.summary.proof,retests:digest(q),tests,prices,extra,paid:q.paid,
    alternatives,pairs};
}
