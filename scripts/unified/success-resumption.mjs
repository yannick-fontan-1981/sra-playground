import assert from 'node:assert/strict';
import {join} from 'node:path';
import {read,save,digest,evidence} from './harness.mjs';
import {inspect} from './panel.mjs';
import {dispatcher} from '../hid/native.mjs';
import {bench,signature} from './interventions.mjs';
import {seeBoard} from '../../src/gsa/symbolic-display.mjs';
import {axesOfChange} from '../../src/gsa/symbolic-transitions.mjs';
import {displayPrefix,pose,observation} from './teaching-views.mjs';

const data=evidence+'U213e-';
const decision=d=>d.modeling?.question?.calculation;
const resolution=d=>d.modelReceipt?.accord?.resumption;
const reference=()=>read(evidence+'U213b-repairs.json.gz');

function link(old,row,decisions){
  // Re-use a paid forecast only when the complete base trajectory and
  // every predicted action, site, property and starting time coincide.
  assert.equal(old.hash,row.hash);
  assert.deepEqual(old.trials.map(t=>t.i),decisions.flatMap((t,i)=>decision(t)?.detour?[i]:[]));
  const repairs=[];
  for(const t of old.trials){
    const r=decision(decisions[t.i]),p=r.detour;
    assert.deepEqual(r.target,t.target);
    assert.equal(r.want,t.want);
    assert.deepEqual(p.witness.commands,t.route);
    assert.deepEqual(p.witness.at,t.projection);
    assert.deepEqual(p.through,t.prefix);
    assert.equal(p.provenance,t.prior);
    if(t.exact&&t.seen)continue;
    const start=resolution(decisions[t.i])?.engaged;
    assert(start);
    const j=decisions.findIndex((entry,k)=>{
      const q=resolution(entry)?.result;
      return k>t.i&&q?.verified&&q.resumed&&q.origin===start.origin;
    });
    assert(j>t.i);
    const now=decision(decisions[j]);
    assert.equal(now.id,r.id);
    assert.equal(now.want,r.want);
    assert.equal(now.contacts[0].law,r.contacts[0].law);
    assert.equal(now.contacts[0].role,r.contacts[0].role);
    assert.equal(now.contacts[0].after,1);
    assert.deepEqual(now.station,r.station);
    assert.equal(now.facets.requirement.evidence.first,r.facets.requirement.evidence.first);
    assert.equal(row.steps[t.i].level,row.steps[j].level);
    const difference=t.route.findIndex((d,k)=>row.steps[t.i+k]?.action!==d);
    const miss=t.returns.findIndex((x,k)=>digest(x.at??null)!==digest(p.witness.path[k]));
    assert(difference>=0&&difference<=miss);
    const regained=decisions.findIndex((v,k)=>k>t.i&&k<=t.i+difference&&
      decision(v)?.id===r.id&&decision(v)?.want===r.want&&decision(v)?.facets?.requirement?.visible);
    assert(regained>t.i);
    repairs.push({i:t.i,j,regained,difference,miss,origin:start.origin,priorAt:t.projection,
      role:r.contacts[0].role,operation:r.station,requirement:r.want,change:resolution(decisions[j]).result});
  }
  return repairs;
}

async function test(row,decisions,repairs){
  const host=dispatcher(row.seed),b=bench(host,row);
  const runs=[];
  try{
    for(const group of Object.values(Object.groupBy(repairs,x=>x.j))){
      const j=group[0].j,start=Math.min(...group.map(t=>t.i));
      const index=row.steps.findIndex(t=>t.level===row.steps[j].level);
      let {state:s,m}=await displayPrefix(b,row,index);
      const r=decision(decisions[j]),forecast=r.detour.witness;
      const checked=[];
      for(let i=index;i<j;i++){
        if(group.some(t=>t.regained===i)){
          assert(observation(s,r).includes(r.want));
          checked.push({i,ref:signature(s),at:pose(m,s)});
        }
        s=await b.advance(i);
      }
      const before=seeBoard(m,s.frame).face,returns=[];
      for(const [k,action] of forecast.commands.entries()){
        s=k?await b.call({action}):await b.advance(j);
        assert.equal(s.levelsCompleted,row.steps[j].level-1);
        const at=pose(m,s);
        if(!k){
          assert.deepEqual(at,r.station);
          const actual=axesOfChange(before,seeBoard(m,s.frame).face);
          assert.equal(({paint:'paint',turn:'orient',shape:'rewrite'})[actual],r.contacts[0].role);
        }
        returns.push({action,at,signature:signature(s)});
      }
      assert.deepEqual(pose(m,s),forecast.at);
      const found=observation(s,r);
      assert(found.includes(r.want));
      runs.push({start,j,checked,control:row.steps.slice(start,j).map(t=>t.action),returns,found});
    }
    return {runs,costs:b.costs};
  }finally{host.close()}
}

if(import.meta.main&&process.argv[2]==='--replay'){
  const dir=join(process.argv[3],'native','counted-factoredtrackedroles'),rows=[];
  for(const old of reference()){
    const raw=read(join(dir,old.code+'.json.gz'));
    const row=inspect(raw,read(join(dir,'panel.json.gz')).manifest);
    const entries=raw.receipt.unified.decisions;
    const repairs=link(old,row,entries);
    if(!repairs.length)continue;
    const record=await test(row,entries,repairs);
    rows.push({audit:row.audit,hash:row.hash,repairs,...record});
    console.log(row.code,repairs.map(t=>[t.i,t.j,t.regained]),record.costs);
  }
  assert(rows.length);
  save(data+'repairs.json.gz',rows);
}

function auditRun(t){
  assert.equal(t.row.hash,t.proof.hash);
  const remap=t.decisions.flatMap(d=>decision(d)?.correspondence??[]);
  const tests=t.decisions.flatMap(d=>decision(d)?.testContact??[]);
  const answered=t.decisions.flatMap(d=>d.modelReceipt?.accord?.activation??[]);
  const resumed=t.decisions.flatMap(d=>resolution(d)?.result??[]);
  return {code:t.row.code,view:t.row.view,finished:t.row.won===t.row.levels,
    shifted:remap.filter(t=>t.shifted>0).length,
    probes:tests.length,answers:answered.length,cycles:answered.filter(t=>t.cycle?.distinct).length,
    results:resumed.length,verified:resumed.filter(t=>t.verified).length,
    returned:resumed.filter(t=>t.resumed&&t.verified).length};
}
export function resumptionEvidence(){
  const runs=read(data+'paired.json.gz'),q=read(data+'paired.json');
  assert.equal(digest(runs),q.chain);
  const raised=read(data+'repairs.json.gz');
  const paid=reference();
  const report=[];
  for(const old of paid){
    const {row,decisions}=runs.find(t=>t.row.code===old.code&&t.row.view==='native'&&
      t.decisions.some(d=>decision(d)?.correspondence));
    const repairs=link(old,row,decisions);
    const r=raised.find(t=>t.audit===row.audit);
    assert.deepEqual(repairs,r?.repairs??[]);
    for(const z of repairs){
      const run=r.runs.find(t=>t.j===z.j);
      assert(run.checked.some(t=>t.i===z.regained&&t.ref===row.steps[z.regained-1].after));
      assert.deepEqual(run.control,row.steps.slice(run.start,z.j).map(t=>t.action));
      const selected=decision(decisions[z.j]);
      assert.equal(run.returns[0].signature,row.steps[z.j].after);
      assert.deepEqual(run.returns[0].at,z.operation);
      assert.deepEqual(run.returns.map(t=>t.action),selected.detour.witness.commands);
      assert.deepEqual(run.returns.at(-1).at,selected.detour.witness.at);
      assert(run.found.includes(z.requirement));
    }
    report.push({code:row.code,tests:old.trials.length,direct:old.trials.filter(t=>t.exact&&t.seen).length,
      linked:repairs.length,shared:r?.runs.length??0,costs:r?.costs??null});
  }
  return {proof:q.chain,replay:digest(raised),comparison:runs.map(auditRun),report};
}
