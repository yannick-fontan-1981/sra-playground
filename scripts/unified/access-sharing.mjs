// Two sources, one choice. Only the sealed public offers and a view of
// present positions/forecasts are exposed before the operation.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,digest,sum} from './harness.mjs';
import {play,referenceReader} from './continuous-play.mjs';
import {commonPlaces,settings} from './access-baseline.mjs';
import {unexposed,timing,combine} from './access-observation.mjs';
import {studies} from './isolated-roles.mjs';
import {CoupledOperations} from '../../src/gsa/factors/role-ensemble.mjs';
import {sight} from '../../src/gsa/factors/access-facts.mjs';
import {SharedAccess} from '../../src/gsa/factors/access-beliefs.mjs';
import {futureFor} from '../../src/gsa/factors/access-future.mjs';
import {createLearner} from '../../src/gsa/knowledge/atlas/learner.mjs';

export class Witness extends CoupledOperations{
  constructor(options){super(undefined,{...options,shareAccess:true})}
  propose(...args){return this.offered=super.propose(...args)}
  facts(addresses){return sight(this.model,this.accessMap,addresses,this.offered)}
  boundary(){super.boundary();this.offered=undefined}
}

export function channels({policy=settings,witness=studies.staging.ordinary,options={},make,contender}={}){
  const history=[],learners=[],latencies=[];
  let left,serial=0;
  const view=make?make(options):new SharedAccess(options);
  const incumbent=()=>{
    left=contender?contender(witness):new Witness(witness);
    return referenceReader(witness,left);
  };
  const factory=()=>{
    const l=createLearner({...policy,exportAccess:true});
    learners.push(l);
    return {...l,commit(input){view.commit(input.command);return l.commit(input)},
      receive(input){
        const reply=l.receive(input);
        history.push(view.receive(reply.accessReview,input.credit));
        return reply;
      },
      boundary(){view.boundary();l.boundary()}
    };
  };
  const consult=input=>{
    const now=performance.now();
    const comparison=view.before(input,addresses=>left.facts(addresses),
      (x,q,cost,limit)=>futureFor(left,x,q,cost,limit));
    if(left.local)comparison.cost.local=left.local;
    latencies.push({access:performance.now()-now,branches:comparison.cost.branches+(left.local??0)});
    serial++;
    return comparison;
  };
  return {incumbent,factory,consult,mode:'vacant',inspect:()=>({
    history,serial,latencies,diagnostics:learners.flatMap(l=>l.report().diagnostics)
  })};
}
export function report(row,data){
  const counts={offers:0,overlays:0,disputes:0,gaps:0,revised:0,probes:0,entered:0,stayed:0,unmeasured:0,other:0,
    firstHand:0,changes:0,scans:0},evidence={},notices=[];
  assert.equal(data.history.length,row.decisions.length);
  for(const [i,d]of row.decisions.entries()){
    const {comparison:q,candidate,ordinary}=d.before;
    assert.equal(q.at,candidate?.proof.at??q.at);
    counts.scans+=q.cost.checks;
    if(ordinary&&q.prefer)counts.changes++;
    for(const [j,item]of q.rows.entries()){
      counts.offers++;
      evidence[item.evidence]=(evidence[item.evidence]??0)+1;
      const shadow=item.fact?.shadow;
      if(shadow)counts.overlays++;
      if(item.disjoint)counts.disputes++;
      if(item.gap)counts.gaps++;
      if(item.revised)counts.revised++;
      const result=data.history[i][j];
      if(item.probe){
        counts.probes++;
        if(result.test)counts[result.test]++;
      }
      if(item.evidence==='supplemented')counts.firstHand++;
      if(item.gap||item.disjoint||item.probe||shadow){
        const x=candidate.proof.access.items[j];
        notices.push({step:i+1,at:q.at,prior:i?row.steps[i-1].after:row.opening,after:row.steps[i].after,
          request:x,assessment:item,result});
      }
    }
  }
  return {code:row.code,opening:row.opening,won:row.won,cost:row.cost,replay:row.proof.count,
    hash:row.hash,counts,evidence,notices,cpuUs:row.cpuUs,measured:timing(data.latencies),
    access:timing(data.diagnostics)};
}

export async function examine(code,config={}){
  assert(commonPlaces.includes(code));
  const {inspect,...params}=channels(config);
  const row=await play(code,params);
  return {row,data:inspect()};
}
function equal(row,prior){
  // consult is absent from the earlier passive witness. Its new result
  // cannot change any of the exposed offers, replies or action budgets.
  const without={...row,decisions:row.decisions.map(d=>{
    const {comparison,...before}=d.before;
    return {...d,before};
  })};
  const a=unexposed(without);
  for(const k of Object.keys(a))assert.deepEqual(a[k],prior[k],row.code+' '+k);
  return digest(a);
}
export async function sharedFacts(output,options={}){
  const ref=read('docs/unified/evidence/C2a-access.json.gz').rows.filter(t=>t.mode==='vacant');
  const rows=[];
  for(const t of ref){
    const {row,data}=await examine(t.code,{options});
    const r=report(row,data);r.clean=equal(row,t);
    rows.push(r);
    console.log(r.code,r.won,r.replay,r.counts.gaps,r.counts.revised,r.counts.probes,r.counts.entered);
  }
  const result={version:1,options,rows,levels:sum(rows,t=>t.won),replay:sum(rows,t=>t.replay),
    totals:combine(rows,'counts'),evidence:combine(rows,'evidence')};
  if(output)save(output,result);
  return result;
}
export async function controls(output){
  const summary={};
  for(const key of ['noFacts','noObligation','noRevision']){
    const {rows,...r}=await sharedFacts(null,{[key]:true});
    summary[key]={...r,rows:rows.map(({code,hash,clean,won,cost,cpuUs,replay,counts})=>
      ({code,hash,clean,won,cost,cpuUs,replay,counts}))};
    console.log(key,r.totals);
  }
  if(output)save(output,summary);
  return summary;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  if(process.argv[2]==='--controls')await controls(process.argv[3]);
  else{
    const result=await sharedFacts(process.argv[2]);
    console.log(result.levels,result.replay,result.totals,result.evidence);
  }
}
