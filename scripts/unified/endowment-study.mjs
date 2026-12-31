// Development only. Fixed populations already released by U690. No
// source identifier, target schedule, role binding or history in the actor.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {study} from './inquiry-study.mjs';
import {digest,read} from './harness.mjs';
import {schedules,reserveWorld,minimum,distinguishable} from './reserve-world.mjs';
import {induceExchange} from '../../src/gsa/knowledge/atlas/resource-relation.mjs';
import {compileAtlas} from '../../src/gsa/knowledge/atlas/catalogue.mjs';
import {account} from '../../src/gsa/knowledge/atlas/consult.mjs';

export function induction(){
  const source=read('docs/unified/evidence/U690a-induction.json.gz');
  const {records}=source;
  const atlas=compileAtlas();
  const infer=rows=>{
    const learned=induceExchange(rows,()=>account(atlas,{limit:32}));
    const direct=induceExchange(rows);
    assert.deepEqual(learned,direct);
    assert.equal(learned.reason,'identified');
    return learned.memory;
  };
  const memory=infer(records);
  assert.equal(digest(memory),'df1638764ff87f9ee1cee02003f0285111f334d7acca57717da592854070014b');
  const mixed=infer(records.map((v,i)=>({...v,exposed:records[(i+1)%records.length].exposed})));
  assert.notDeepEqual(memory,mixed);
  return {memory,mixed};
}

export const {memory,mixed}=induction();
export const arms=Object.freeze({
  model:{resources:{memory}},direct:{resources:{memory},direct:true},
  permuted:{resources:{memory},invert:true,repeat:true,reverseSensors:true,reverseOptions:true},
  cold:{resources:{}},mixed:{resources:{memory:mixed}},
  full:{resources:{full:true}},fullmemory:{resources:{full:true,memory}},
  first:{resources:{memory},policy:'first'},
  unlinked:{resources:{memory},policy:'unlinked'},
  isolated:{resources:{memory,partial:false}},
  withdrawn:{resources:{memory},withdraw:['world.stock.consume']}
});
export function* stocks(){
  const entries=schedules();
  const sample=entries.concat(entries.filter(t=>t.law==='refusal').map(t=>({...t,law:'opposite'})));
  const historical=read('docs/unified/evidence/U690e-protection.json.gz').records.filter(t=>t.v===0);
  assert.deepEqual(sample,historical.map(r=>r.spec));
  const groups=new Map(),pool=Array.from(new Set(sample.map(t=>t.law)));
  for(const [i,spec] of sample.entries()){
    const {n,f,marks,law,remaining}=spec;
    const key=digest([n,f,marks]);
    if(!groups.has(key))groups.set(key,groups.size);
    const floor=minimum(spec),feasible=floor<=remaining;
    assert.equal(floor,historical[i].shortest);
    const {guarantee}=distinguishable(spec,pool);
    yield {class:'stock',base:groups.get(key),truth:{law,remaining},
      bound:{floor,feasible,guarantee},create(){
        const t=reserveWorld(spec,0);return {show:t.draw,send:t.send};
      }};
  }
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
  await study(process.argv[2],process.argv[3].split(','),[...stocks()],arms,
    (_,arm)=>['model','cold','mixed','full'].includes(arm));
