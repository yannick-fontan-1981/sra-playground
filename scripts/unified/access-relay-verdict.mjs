import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {read,save,digest,sum} from './harness.mjs';
import {arms,codes,settings} from './access-relay.mjs';
import {asset as previous} from './access-disclosures-verdict.mjs';
import {asset as matched} from './matched-dependency-verdict.mjs';
import {firstDifference} from './matched-component-verdict.mjs';
import {openCode} from './discovery-roster.mjs';
import {verify} from './role-relay-verdict.mjs';
import {strip} from './access-disclosures.mjs';
import {frozenBatch} from './open-batches.mjs';
import {divergence} from './reconstruction-verdict.mjs';

export const source='62c9eed50c6112b01ff3f608e75a8cc85428ca57';
export const asset='docs/unified/evidence/U790d-live.json.gz';

function measurements(u,offset,kind){
  const v={matched:0,different:0,changed:0,absent:0};
  let first=null;
  for(const t of u){
    const z=t[kind];
    assert.deepEqual(Object.keys(z).sort(),Object.keys(v).sort());
    assert.equal(z.matched+z.different+z.absent,kind==='material'?t.transformed:t.forecasts);
    assert(z.changed<=z.matched);
    for(const k in v){assert(Number.isSafeInteger(z[k])&&z[k]>=0);v[k]+=z[k]}
    if(z.changed&&first==null)first=offset+t.at;
  }
  return {...v,first};
}
export function summarize(row,arm,relation){
  const h=row.history,{usage,id,loaded,material,turns,choices}=h.stats.received;
  assert.equal(loaded,arm!=='silent');
  assert.equal(material,!!relation.conversion&&['joint','direct','material'].includes(arm));
  assert.equal(turns,!!relation.passage&&['joint','direct','passage'].includes(arm));
  assert.equal(id,digest(relation));
  assert.equal(choices,h.notes.length);
  assert(!h.preparation&&!h.examined&&!h.allow);
  assert.equal(h.questions,digest(h.notes.map(t=>t.question)));
  assert.equal(h.decisions,digest(h.notes));
  for(const [i,t]of usage.entries()){
    assert(t.at>0&&t.at<=choices&&(!i||usage[i-1].at<t.at));
    assert(h.notes[t.at-1].premises.includes('dependent'));
    if(!material)assert(!t.transformed&&!t.substrates);
    if(!turns)assert(!t.forecasts&&!t.gates&&!t.sites);
    if(!(material||turns))assert.fail('Forfeited authority');
  }
  const extra=h.stats.modules.filter(s=>s.includes('knowledge/common/'));
  assert.deepEqual(extra,['access-message','motion-message','role-token'].map(k=>'gsa/knowledge/common/'+k+'.mjs'));
  const t=usage[0],n=row.modelSteps;
  return {choices,consultations:usage.length,first:t?{at:t.at+n,marks:t.sites,
      gates:t.gates,substrates:t.substrates}:null,
    material:measurements(usage,n,'material'),passage:measurements(usage,n,'passage')};
}

export function verdict({items,index}){
  const earlier=read(previous),base=read(matched),historic=read('docs/unified/evidence/U722b-intact.json.gz');
  assert.deepEqual(codes,earlier.report.eligible);
  assert.equal(index.source,source);
  assert.equal(index.policy,digest(settings));
  assert.deepEqual(index.arms,arms);
  for(const v of [items,index.receipts,index.plan])assert.equal(v.length,codes.length*arms.length);
  const [code]=codes;
  const prior=earlier.items.find(t=>t.origin.code===code);
  const h=historic.run.records.find(t=>t.code===code);
  const k=prior.result,relation=k.audit.at(-1).relation;
  assert.equal(prior.seal,digest(k));
  const rows={},cases={};
  for(const [i,item]of items.entries()){
    const {arm,result:r}=item;
    assert(arms.includes(arm)&&!rows[arm]);
    rows[arm]=r;
    assert.deepEqual(item.origin,openCode(code));assert.equal(r.code,code);
    assert.deepEqual(index.plan[i],{code,arm});
    for(const key of ['source','node','policy'])assert.equal(item[key],index[key]);
    assert.equal(item.seal,index.receipts[i]);assert.equal(item.seal,digest(r));
    verify(r,{actor:'model',allow:false},k,h,historic.seals.find(t=>t.code===code));
    assert.deepEqual(r.retention.held,[]);
    assert.deepEqual(r.retention.claims.relation,relation);
    assert.deepEqual(strip(r.acquisition),strip(k.audit));
    const signals=summarize(r,arm,relation);
    const matchedArm=({joint:'uncovered',direct:'uncovered',marks:'bare',
      material:'floorbare',passage:'gatebare',silent:'neither'})[arm];
    const paired=base.items.find(t=>t.arm===matchedArm);
    assert.equal(paired.seal,digest(paired.result));
    const s=r.history.stats;
    cases[arm]={won:r.won,steps:r.steps.length,from:r.modelCredits,to:r.delegatedCredits,
      undo:sum(r.steps,t=>+(t.action==='undo')),reset:sum(r.steps,t=>+(t.action==='reset')),
      unchangedFromH:!divergence(r,h),paired:matchedArm,repeat:r.hash===paired.result.hash,
      elapsedMs:item.elapsedMs,cpuMs:item.cpuUs/1000,childMs:(s.cpu.user+s.cpu.system)/1000,
      peakKiB:s.peakKiB,signals};
  }
  for(const [arm,r]of Object.entries(rows)){
    const v=cases[arm];
    v.firstQuestion=firstDifference(r,rows.silent,'question');
    v.firstGesture=firstDifference(r,rows.silent,'request');
    v.changes=divergence(r,rows.silent);
    assert.equal(v.firstGesture,v.changes?.at??null);
  }
  const m=rows.joint;
  assert.deepEqual(m.steps,rows.direct.steps);
  assert.equal(m.history.decisions,rows.direct.history.decisions);
  assert.deepEqual(m.history.stats.received,rows.direct.history.stats.received);
  return JSON.parse(JSON.stringify({code,modelSteps:k.steps.length,summary:cases,
    steps:sum(Object.values(cases),v=>v.steps),
    interaction:cases.joint.won-cases.material.won-cases.passage.won+cases.marks.won}));
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [out=asset,root]=process.argv.slice(2);
  if(root)assert(!existsSync(out));
  const data=root?frozenBatch(root,arms,codes):read(out);
  const report=verdict(data);
  if(root)save(out,{...data,report});
  assert.deepEqual(read(out).report,report);
  for(const [arm,v]of Object.entries(report.summary))
    console.log(arm,v.won,v.steps,v.firstQuestion,v.firstGesture,v.repeat,v.signals.consultations);
  console.log(report.interaction,report.steps,report.summary.joint.signals);
}