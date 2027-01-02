// Post-run evidence only. Five precommitted opening rules, development A+B.
import './closed.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {pathToFileURL} from 'node:url';
import {steering} from '../../../src/gsa/knowledge/common/steering.mjs';
import {openCode,registry,sum,digest,evidence} from './admissions.mjs';
import {rules,settings,account} from './initiation.mjs';
import {spent} from './relay.mjs';
import {willing} from './opening-duty.mjs';
import {validate,accounts,compare,segments,archive,record,verify} from './coverage.mjs';

const revision='87b7916dae003b79d8ad9240db3de4ee5cb5b82b';
const folder='../u-lab/U929-initiation/';
export const target=evidence+'U929b-duty.json.gz';
const read=f=>JSON.parse(gunzipSync(readFileSync(f)));
const pick=(rows,arm)=>rows.filter(t=>t.arm===arm).map(t=>t.result);
const table=xs=>Object.fromEntries(xs.map(x=>[x.code,x]));
const distribution=xs=>Object.fromEntries(Object.entries(Object.groupBy(xs,x=>x)).map(([k,v])=>[k,v.length]));
function pack(){
  const index=read(folder+'index-'+rules.join(',')+'.json.gz'),room=read(folder+'room.json.gz');
  const items=index.plan.map(({code,arm})=>{
    openCode(code);assert(rules.includes(arm));
    return read(folder+arm+'/'+code+'.json.gz');
  });
  return {index,room,items};
}
function reference(x,y){
  assert.equal(x.hash,y.hash);
  assert.deepEqual(x.receipts,y.receipts);
  assert.deepEqual(x.proof,y.proof);
}
function checkChoice(x,a,controls,event){
  account(a,x);
  const {initiative:e,code,receipts}=x,t=receipts[0],p=e.admission;
  const summary={code,menu:e.menu,skipped:e.facts.skip,actor:t.committed?t.who:
    receipts[1]?.committed?receipts[1].who:null,
    basis:e.facts.skip?'skip':p?.reason??(t.lack?'silent':'offer'),
    preview:!!p,spent:spent(t.before,t.left),branches:t.branches,after:x.hand?.at??null};
  if(e.facts.skip){
    reference(x,controls.meter[code]);
    return summary;
  }
  if(p){
    assert.deepEqual(p.evidence,steering(event.proof.project));
    assert.equal(p.preview,digest([event.before,event.proof]));
    assert.equal(p.branches,event.proof.cost.branches);
    assert.deepEqual(t.before,event.before);
    if(!willing(p.reason)){
      assert.deepEqual(t.left,event.proof.cost.left);
      assert.deepEqual(summary.spent,event.proof.cost.spent);
      assert.equal(t.at,1);
      return summary;
    }
  }
  reference(x,controls.decline[code]);
  return summary;
}
export function evaluate(input,prior=read(archive),opened=read(evidence+'U924b-general.json.gz')){
  validate(input,rules,settings,revision);
  for(const name of ['proof','paid']){
    const v=input.room.variants[name];
    assert.equal(v.seal,settings.screenedSeals[name]);
    assert.equal(v.seal,digest(v.listing));
  }
  verify(prior);
  const originals=table(pick(opened.items,'active'));
  const old=Object.fromEntries(prior.index.arms.map(k=>[k,pick(prior.items,k)]));
  const controls=Object.fromEntries(Object.entries(old).map(([k,v])=>[k,table(v)]));
  const current=Object.fromEntries(rules.map(k=>[k,pick(input.items,k)]));
  const cross=Object.fromEntries(rules.map(k=>[k,table(current[k])]));
  const totals={},choices={},contrasts={};
  for(const a of rules){
    const rows=current[a];
    const details=choices[a]=rows.map(x=>checkChoice(x,a,controls,originals[x.code].events[0]));
    const t=totals[a]=accounts(input.items.filter(x=>x.arm===a));
    assert.equal(t.steps,t.replayed);assert.equal(t.games,40);assert.equal(t.levels,270);
    t.basis=distribution(details.map(d=>d.basis));
    t.starts=distribution(details.map(d=>d.actor??'none'));
    t.noGesture=rows.filter(t=>!t.steps.length).length;
    t.offers=details.filter(d=>d.preview).length;
    const refusals=details.filter(d=>d.preview&&!willing(d.basis));
    t.refusalCost={count:refusals.length,branches:sum(refusals,d=>d.branches),
      ...Object.fromEntries(Object.keys(details[0].spent).map(k=>[k,sum(refusals,d=>d.spent[k])]))};
    t.bothActed=rows.filter(x=>['K','H'].every(w=>x.receipts.some(r=>r.who===w&&r.committed))).length;
    const comparisons=contrasts[a]={};
    for(const k of ['history','active','decline','motor','mixed','proof','prudent','paid']){
      if(k===a)continue;
      const reference=old[k]??current[k];
      comparisons[k]={...compare(reference,rows),segments:segments(reference,rows)};
    }
  }
  for(const {code}of registry){
    const {menu,admission:p}=cross.proof[code].initiative;
    for(const a of rules){
      const x=cross[a][code];
      assert.deepEqual(x.initiative.menu,menu);
      if(x.initiative.admission){
        assert.equal(x.initiative.admission.preview,p.preview);
        if(a==='prudent')assert.deepEqual(x.initiative.admission,p);
      }
      if(a==='prudent'&&!x.initiative.facts.skip)reference(x,cross.proof[code]);
    }
    if(p&&!willing(p.reason))reference(cross.proof[code],cross.paid[code]);
  }
  return {cases:input.items.length,commands:sum(input.items,x=>x.result.steps.length),
    totals,choices,contrasts};
}
export function check(data){
  const r=evaluate(data);assert.deepEqual(JSON.parse(JSON.stringify(r)),data.report);
  return r;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  if(process.argv[2]==='--write'){
    const data=pack();data.report=evaluate(data);record(target,data);
  }
  const r=check(read(target));console.log(r.cases,r.commands);
  for(const a of rules){
    const {won,full,steps,starts,basis}=r.totals[a];
    console.log(a,won,full,steps,starts,basis);
  }
}
