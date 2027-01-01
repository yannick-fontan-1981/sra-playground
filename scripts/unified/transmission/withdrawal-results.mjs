// Examiner only. Necessity is conditional on the other sixteen lessons.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,digest} from '../harness.mjs';
import {focus} from './incidence.mjs';
import {arms,omissions} from './withdrawals.mjs';
import {analyze,by,checkedReport} from './impact.mjs';
import {identical} from './audit.mjs';

const source='3587408f9c74733784fd82c9df216693dce35a57';
const asset='docs/unified/evidence/U862d-withdrawals.json.gz';
function baseline(){
  const {items}=read('docs/unified/evidence/U862b-cases.json.gz');
  const get=arm=>new Map(items.filter(t=>t.arm===arm).map(t=>{
    assert.equal(t.seal,digest(t.result));
    return [t.result.code,t.result];
  }));
  return {reference:get('joined'),joint:get('order')};
}
export function inspect(batch){
  const {reference,joint}=baseline();
  const {groups,report}=analyze(batch,{arms,codes:focus,source,reference});
  const cause={};
  for(const code of focus){
    const which=k=>by(groups,k,code);
    const base=which('active'),both=which('joint');
    identical(base,reference.get(code));
    identical(both,joint.get(code));
    const s=which('sequence'),f=which('facets');
    identical(s,code==='CATL'?both:base);
    identical(f,code==='LS20'?both:base);
    assert.equal(s.won+f.won,base.won+both.won);
    const details=Object.entries(omissions).map(([name,arm])=>{
      const prev=arms.active.lessons;
      const gone=prev.filter(t=>!arm.lessons.some(v=>digest(t)===digest(v)));
      assert.equal(gone.length,1);
      const {kind,proposal}=gone[0].proposition;
      const delta=report[name].differences.find(t=>t.code===code);
      const r=which(name);
      const cut=delta.first?.at;
      // The first changed calculation and the first command are distinct.
      let earlier=null;
      for(let i=0;i<(cut??base.events.length);i++){
        const a=base.events[i]?.proof,b=r.events[i]?.proof;
        if(digest(a??null)!==digest(b??null)){
          earlier=i+1;break;
        }
      }
      function ahead(run){
        if(!cut)return;
        const p=run.events[cut-1]?.proof;
        if(!p)return null;
        const a=p.acquisition;
        return {stop:a?.stop??null,need:!!a?.need,planned:!!a?.planned,
          connected:a?.consultation?.proof?.permission??null,selected:p.project?.effect??null,
          branches:p.cost.branches,edges:p.cost.spent.edges};
      }
      const row={kind,proposal,earlier,diverge:cut??null,delta:delta.delta,
        prior:ahead(base),newer:ahead(r)};
      if(cut)assert(earlier!==null&&earlier<=cut);
      if(delta.delta)assert(cut);
      return row;
    });
    cause[code]=details;
  }
  // Keep the matched comparisons in each arm. No sum of contributions.
  for(const [k,s]of Object.entries(report)){
    assert(s.branches<=32);
    if(!omissions[k])continue;
    s.conditional=Object.fromEntries(focus.map(c=>[c,cause[c][Object.keys(omissions).indexOf(k)]]));
  }
  return report;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const report=checkedReport(asset,process.argv[2],arms,focus,inspect);
  console.log('trajectories',Object.keys(report).length*focus.length,
    'gestures',Object.values(report).reduce((n,x)=>n+x.gestures,0));
}
