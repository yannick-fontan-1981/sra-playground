// Development A+B only. This program reads the already completed
// comparisons, with no entry point for the reserved panel.
import './closed.mjs';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {registry,digest,sum,evidence} from './admissions.mjs';
import {target,check as priorCheck} from './initiative-results.mjs';
import {archive,validate,record,accounts,segments,compare} from './coverage.mjs';
import {account} from './initiation.mjs';
import {anchor,scratch,configuration,frozen} from './repeat-opening.mjs';
import {spent} from './relay.mjs';
const revision='957ad6510a117f271a6fd748af295916cf5ba0c9';
const path=evidence+'U935b-repeat.json.gz';
const read=p=>JSON.parse(gunzipSync(readFileSync(p)));
const group=(input,k)=>input.items.filter(r=>r.arm===k);
const result=items=>items.map(t=>t.result);
const assoc=(keys,fn)=>Object.fromEntries(keys.map(k=>[k,fn(k)]));
const metrics=['accountedCPU','readerKiB','hostKiB'];
const proposal={accountedCPU:1302760000,readerKiB:1614560,hostKiB:523076};
function pack(){
  const room=read(scratch+'room.json.gz'),index=read(scratch+'index.json.gz');
  const items=registry.map((_,i)=>read(scratch+i+'.json.gz'));
  return {room,index,items};
}
// A reader's wall time, CPU and high water marks can vary. Preserve all
// structural records for comparison, including the decision not to emit.
const stable=({H,K,...common})=>({...common,integrity:{H:H?.stats,modules:H?.imports,K:K?.state.counts}});
const stableFields=x=>assoc(['initiative','steps','proof','receipts','hand','cost','hash','opening','state'],
  k=>digest(x[k]??null));
export function commonBills(prior,current,comparison){
  const side=rows=>{
    const records=rows.flatMap((r,i)=>{
      const {common,code}=comparison.rows[i];
      assert.equal(r.code,code);
      // Include a silent refusal before a command in the common prefix.
      // Account for an unmatched final stop in the full metrics only.
      const prefix=r.receipts.filter(t=>t.at<=common);
      assert.equal(prefix.filter(t=>t.committed).length,common);
      return prefix;
    });
    const bills=records.map(t=>spent(t.before,t.left));
    const units=Object.keys(bills[0]??{});
    return {actions:records.filter(t=>t.committed).length,calls:records.length,
      refused:records.filter(t=>t.lack==='policy-refusal').length,
      branches:sum(records,t=>t.branches),work:assoc(units,k=>sum(bills,t=>t[k]))};
  };
  return {base:side(prior),repeat:side(current)};
}
function qualification(t){
  return assoc(metrics,k=>({limit:proposal[k],measured:t[k],within:t[k]<=proposal[k]}));
}
function paired(prior,current){
  const change=compare(prior,current);
  return {change,levels:segments(prior,current),prefixCost:commonBills(prior,current,change)};
}
function evaluate(input,initial,baseline){
  validate(input,['proof'],configuration,revision);
  assert.equal(input.index.count,1);
  assert.equal(input.index.node,'v24.22.1');
  assert.equal(input.room.anchor,anchor);
  assert.deepEqual(input.room.ids,frozen());
  const {proof}=input.room;
  assert.equal(proof.seal,configuration.screenedSeals.proof);
  assert.equal(digest(proof.listing),proof.seal);
  assert.deepEqual(proof,initial.room.variants.proof);
  assert.equal(initial.index.source,anchor);
  assert.equal(input.index.node,initial.index.node);
  assert.deepEqual(input.room.manifest,initial.room.manifest);
  const old=result(group(initial,'proof'));
  const now=result(input.items);
  const rows=now.map((row,i)=>{
    const r=old[i];assert.equal(r.code,row.code);
    account('proof',row);
    assert(input.items[i].elapsedMs<600000);
    const a=stableFields(r),b=stableFields(row);
    const diff=Object.keys(a).filter(k=>a[k]!==b[k]);
    const before=digest(stable(r)),after=digest(stable(row));
    return {code:row.code,before,after,equal:before===after,diff,
      preview:row.initiative.admission?.preview,reason:row.initiative.admission?.reason,
      first:row.steps[0]??null,branches:row.receipts[0].branches,
      charged:row.receipts[0].left,entry:row.hand?.first??null,
      actor:row.receipts.find(t=>t.committed)?.who,hand:!!row.hand,
      committed:row.receipts.find(t=>t.committed)?.committed};
  });
  for(const item of rows){
    if(!item.hand)continue;
    assert.equal(item.actor,'H');
    assert.equal(item.entry?.committed,item.committed);
    assert.equal(item.entry?.after,item.first?.after);
  }
  const verify=accounts(input.items);
  assert.equal(verify.games,40);assert.equal(verify.levels,270);
  assert.equal(verify.replayed,verify.steps);
  const all={...baseline.report.totals,proof:initial.report.totals.proof,repeat:verify};
  assert.deepEqual(assoc(metrics,k=>Math.max(all.history[k],all.meter[k])),proposal);
  const refs=['history','empty','active','proof'];
  const series=assoc(refs,k=>paired(k==='proof'?old:result(group(baseline,k)),now));
  const compatible=assoc([...refs,'meter','restart','repeat'],k=>qualification(all[k]));
  return {rows,stable:rows.filter(t=>t.equal).length,series,compatible,totals:verify,
    unchangedFields:assoc(Object.keys(stableFields(old[0])),k=>rows.filter(t=>!t.diff.includes(k)).length),
    fast:input.index.elapsedMs,initial:initial.index.policy,policy:input.index.policy,source:revision};
}
export function check(data,initial=read(target),baseline=read(archive)){
  priorCheck(initial); // Recomputes U929 and verifies its U926c reference.
  const v=evaluate(data,initial,baseline);
  assert.deepEqual(JSON.parse(JSON.stringify(v)),data.report);
  return v;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const initial=read(target),baseline=read(archive);
  if(process.argv[2]==='--write'){
    const input=pack();input.report=evaluate(input,initial,baseline);
    record(path,input);
  }
  const r=check(read(path),initial,baseline),t=r.totals;
  console.log('Development only',r.stable,t.won,t.full,t.steps,t.peakBranch);
  console.log(r.unchangedFields,r.compatible.repeat);
  if(r.stable!==40)console.log(r.rows.filter(v=>!v.equal).map(x=>[x.code,x.diff]));
}
