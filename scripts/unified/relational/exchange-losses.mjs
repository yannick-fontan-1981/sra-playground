// Post-freeze diagnostic. Hold each hidden situation fixed and inspect
// the other legal worlds with the same paid prefix. No new fitting.
import assert from 'node:assert/strict';
import {read,sum} from '../harness.mjs';
import {path,inspect} from './exchange-trial.mjs';
import {accept} from './exchange-worlds.mjs';

const record=read(path),{games}=inspect(record);
const get=(k,i)=>record.groups[k].result[i];
const episode=games.map((g,i)=>{
  const a=get('active',i),b=get('immediate',i),p=a.proof;
  const success=Number(a.accepted)-Number(b.accepted);
  const keys=a.answer.kept.map(j=>p.laws[j]);
  const values=g.input.offers.map((_,h)=>keys.filter(hidden=>accept({input:g.input,hidden},h)).length);
  const initial=a.proof.choice,final=a.answer.choice;
  assert.equal(values[final],Math.max(...values));
  return {index:i,base:g.index,family:g.family,success,initial,final,values,
    possible:keys.length,full:values[final]===keys.length,prepared:p.pulse.length===2,
    actions:a.steps-b.steps,uncertain:values[initial]<keys.length};
});
const byBase=[...Map.groupBy(episode,e=>e.base).values()].map(g=>sum(g,e=>e.success));
const negatives=episode.filter(e=>e.success<0);
assert.deepEqual(negatives.map(t=>t.index),[782,832,1070,1120]);
assert(negatives.every(e=>!e.full));
assert.equal(byBase.length,24);
assert.equal(Math.min(...byBase),5);
const chosen=episode.filter(t=>t.prepared);
console.log('By base',byBase.join(' '),'actions',sum(episode,t=>t.actions));
console.log('Covered by all live hypotheses',chosen.filter(t=>t.full).length,'of',chosen.length);
for(const v of [episode[1],...negatives])console.log(JSON.stringify(v));

import {supportedChange} from '../../../src/gsa/knowledge/common/retained-choice.mjs';
import {account} from '../../../src/gsa/knowledge/common/bounded-enquiry.mjs';
// Secondary, exposed analysis only. All sensing is over before the
// final decision. Keep exactly the original prepaid observations.
let switches=0,admitted=0,saved=0,rejectedUseful=0,score=0,checks=0;
for(const [i,g]of games.entries()){
  const {proof:p,answer:r,accepted}=get('active',i);
  const bill=account();
  bill.debit(r.cost.spent);
  const altered=p.choice!==r.choice;
  const ok=altered&&supportedChange(p.rows,r.kept,p.choice,r.choice,bill).admitted;
  const result=accept(g,ok?r.choice:p.choice);
  switches+=Number(altered);
  admitted+=Number(ok);
  saved+=Number(result&&!accepted);
  rejectedUseful+=Number(!result&&accepted);
  checks+=bill.report().spent.tests-r.cost.spent.tests;
  score+=Number(result);
  assert(!get('cold',i).accepted||result);
}
console.log('Exploratory only',{switches,admitted,saved,rejectedUseful,score,checks});
