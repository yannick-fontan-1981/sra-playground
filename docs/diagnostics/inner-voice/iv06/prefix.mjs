// Replay the two established IV-05 prefixes before testing a new policy.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {run,isolated,digest} from '../iv05/ss11-native.mjs';
import {monitor} from '../iv05/actor.mjs';
const here=s=>new URL(s,import.meta.url);
const old=JSON.parse(readFileSync(here('../iv05/ss11.json')));
const result={};
for (const mode of ['observe','active']) {
  const v=monitor(mode),copies=[];
  const r=await run({observer:v,intervention:async c=>{
    copies.push({n:v.history.length+1,c});
    return v.intervene(c);
  }});
  const {commands,tickets,fields}=old.summaries.find(s=>s.mode===mode).at80;
  assert.deepEqual([digest(r.commands),digest(r.receipts),digest(r.triplets)],[commands,tickets,fields]);
  const table=v.history.map((p,i)=>{
    const t=p.offer.steps.at(-1),e=p.effect,order=p.offer.choiceSelection;
    return {at:p.n,goal:p.offer.kind,actor:p.facts.actor,from:e.from,to:e.to,
      other:e.otherChanges,ok:e.matched,command:r.receipts[i].command,
      plan:p.offer.steps.length,left:p.offer.steps.length-p.index-1,
      target:t.to??t.contact,terminal:t.action.action_ref,score:p.offer.score,
      excluded:order?.excluded,firstAlternative:order?.alternatives[1]};
  });
  const probes=[];
  for(const {n,c} of copies.filter(s=>[17,28,36,44,54,55,62,71,72].includes(s.n))){
    const options=[];
    for(let i=0;i<32;i++){
      const o=(await isolated(structuredClone(c)))?.offer;
      if(!o)break;
      const t=o.steps.at(-1);
      options.push({kind:o.kind,target:t.contact??t.to,stance:t.from,score:o.score,length:o.steps.length,terminal:t.action.action_ref});
      if(!o.test||c.h.guarded.includes(o.test))break;
      c.h.guarded.push(o.test); // copy only, never sent
    }
    probes.push({n,first:options[0],alternative:options.find(x=>x.kind===options[0].kind&&!c.h.goals.includes(x.target))});
  }
  const at=n=>copies.find(x=>x.n===n).c;
  const gate=table[15].other.length?null:v.history[15].facts.to.join(',');
  const patch=c=>{
    const {pitch,phase}=c.h.shape,[x,y]=gate.split(',').map(Number);
    return c.rows.slice(phase[1]+y*pitch,phase[1]+(y+1)*pitch).map(row=>row.slice(phase[0]+x*pitch,phase[0]+(x+1)*pitch));
  };
  const signal=[13,14,17].map(n=>patch(at(n)));
  assert.deepEqual(signal[0],signal[2]);assert.notDeepEqual(signal[0],signal[1]);
  assert.deepEqual(table[12].other,[gate]);assert.deepEqual(table[13].other,[gate]);
  assert.equal(table[15].ok,false);
  const matches=[27,35,43,51,52,53,61,62,70].map(n=>[n,r.receipts.filter(t=>t.transition===r.receipts[n-1].transition).map(t=>t.n)]);
  for(const n of [18,36,mode==='observe'?54:55])for(let j=0;j<7;j++)
    assert.equal(r.receipts[n+j-1].transition,r.receipts[17+j].transition);
  result[mode]={commands,tickets,fields,gate,signal,probes,matches,table};
}
const file=here('prefix.json');
if(process.argv.includes('--write'))writeFileSync(file,JSON.stringify(result,null,1)+'\n');
else assert.deepEqual(JSON.parse(JSON.stringify(result)),JSON.parse(readFileSync(file)));
console.log('SS11 · both 80-ticket prefixes, fields, preparations, public gate patches and native probes verified');
