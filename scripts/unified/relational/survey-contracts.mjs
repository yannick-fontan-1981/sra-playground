// Laboratory C. The ordinal of a construction is not available to any
// planner. Only the procedure for a fixed public request changes.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {read,save,digest} from '../harness.mjs';
import {geometry} from '../../../src/gsa/knowledge/common/surface-facts.mjs';
import {meter} from '../../../src/gsa/knowledge/common/surface-search.mjs';
import {session} from '../../../src/gsa/knowledge/common/service-session.mjs';
import {assess} from '../../../src/gsa/knowledge/common/competing-suppliers.mjs';

export const asset='docs/unified/evidence/U911a-certificates.json.gz';
const long={permute:true},one={permute:true,range:1},near={permute:true,range:3};
const follower={area:2},push={translation:true,from:[1,0],to:[2,0]};
const laws=[
  [{}],[long],[one],[near],[follower],[long,{}],
  [near,long],[one,follower,long],[push,one],[follower,long],[push,long],
];
const kinds=['vacancy','material','risk','image','agent'];

export function* scenes(){
  for(const [i,a]of laws.entries())for(const [j,b]of laws.entries()){
    if(a.length===1&&b.length===1)continue;
    for(const kind of kinds)for(const t of [5,18,33]){
      for(const cover of ['open','barrier','occluded','bridge']){
        if(t===18&&cover==='bridge')continue;
        const incoming=kind==='agent';
        const site=t-1;
        const choose=k=>k===kind?[t]:[];
        const state={agents:[0,28,...choose('agent')],turn:0,crates:choose('material'),
          threats:choose('risk'),mirrors:choose('image'),bridges:cover==='bridge'?[17]:[]};
        const marked=kind==='image'?[{directions:[1,3],incline:-1}]:[];
        const model={places:Array(35),state,laws:[a,b,...incoming?[[{}]]:[]],
          pool:{w:7,walls:cover==='occluded'?[site]:[],water:[3,10,17,24,31],
            conditions:[],gates:cover==='barrier'?[{i:site,open:false}]:[],
            reflectors:marked,disproved:[]}};
        const sites=incoming?[0,6,34]:[0,34];
        yield {model,sites,code:[i,j,kind,t,cover]};
      }
    }
  }
}

function check(model,sites,o){
  return session().call(cost=>{
    const left=cost.budget.edges,ledger=meter(cost);
    const t=assess(geometry(model),model,{sites},{menu:[1,2,3,4,6],cost},ledger,o);
    assert(!ledger.stats.cut);
    const r=t?.report;
    return {decision:t?.applied?t.debit:[],proof:r?.procedure,work:left-cost.budget.edges,
      probes:r?.projections??0,applied:!!t?.applied};
  });
}

export function verify(){
  const breakdown={},contrasts=[],rows=[];
  for(const {model,sites,code}of scenes()){
    const reference=check(model,sites,{}),cheap=check(model,sites,{reduceSurvey:true});
    assert.deepEqual(cheap.decision,reference.decision);
    const id=cheap.proof?.proof.selected.at(-2)??(cheap.proof?'survey':'outside');
    const info=(breakdown[id]??={count:0,positive:0,projections:0,avoided:0,work:0,
      reference:0,more:0,less:0,first:code});
    info.count++;info.positive+=Number(reference.applied);
    info.projections+=reference.probes;
    info.avoided+=reference.probes-cheap.probes;
    info.work+=cheap.work;info.reference+=reference.work;
    info.more+=Number(cheap.work>reference.work);info.less+=Number(cheap.work<reference.work);
    if(cheap.proof?.applied){
      assert(!reference.applied);
      assert.equal(cheap.probes,0);
    }
    if(cheap.proof){
      for(const flag of ['auditBounds','needWitnesses','directBounds','inheritedBounds',
        'reverseBounds','withholdBounds']){
        const other=check(model,sites,{reduceSurvey:true,[flag]:true});
        assert.deepEqual(other.decision,reference.decision);
        if(flag==='auditBounds'&&cheap.proof.applied)assert(other.proof.checked);
        if(flag==='reverseBounds'||flag==='directBounds'){
          assert.deepEqual(other.proof.proof.selected,cheap.proof.proof.selected);
          assert.equal(other.probes,cheap.probes);
        }else assert.equal(other.probes,reference.probes);
      }
    }
    if(reference.applied&&code.at(-1)==='barrier'){
      const control=check(model,sites,{presentOnly:true});
      if(!control.applied)contrasts.push({code,prices:reference.decision});
    }
    rows.push([code,reference.decision,id,reference.probes,cheap.probes,reference.work,cheap.work]);
  }
  assert(contrasts.length);
  const raw=Object.values(breakdown);
  const totals=Object.fromEntries(Object.keys(raw[0]).filter(k=>k!=='first')
    .map(k=>[k,raw.reduce((n,q)=>n+q[k],0)]));
  return {totals,breakdown,differences:contrasts,seal:digest(rows)};
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const data=verify();
  if(process.argv[2]==='--write'){assert(!existsSync(asset));save(asset,data)}
  assert.deepEqual(data,read(asset));
  console.log(data.totals,data.differences.length,digest(data));
}
