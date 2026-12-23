// Offline diagnostic only. Reconstruct the first transition for each
// initially blocked game after play, and distinguish a missing scene
// interpretation from the absence of a feasible plan.
import {dispatcher} from './native.mjs';
import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {gzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {parts} from '../../src/gsa/causal-relations.mjs';
import {lattices,transport,rendezvous,neighbourhood} from '../../src/gsa/role-competition.mjs';

const [root,out]=process.argv.slice(2);
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const view=({frame,level,levelsCompleted,state,availableActionIds})=>({frame,level,levelsCompleted,state,availableActionIds});
const grid=b=>b.frame.flat().map(v=>v.toString(16)).join('');
const openings=[];
for(const f of readdirSync(root,{recursive:true}).filter(f=>f.startsWith('competition-focus-')&&f.endsWith('.json'))){
 const {receipt:r,sha256}=JSON.parse(readFileSync(join(root,f)));
 assert.equal(hash(r),sha256);
 const engine=dispatcher(r.seed);
 try{
  const b=await engine.send({type:'load',code:r.code,level:1}),a=r.steps[0];
  assert.equal(hash(view(b)),r.opening);
  const next=await engine.send({type:'action',actionId:a.action,data:a.point});
  assert.equal(hash(view(next)),a.after);
  const s=parts(b.frame),allowed=b.availableActionIds;
  const mobile=[1,2,3,4].every(d=>allowed.includes(d));
  const candidates=[];
  if(allowed.includes(6)&&neighbourhood(b.frame,s))candidates.push('template');
  if(mobile&&rendezvous(b.frame,s))candidates.push('intercept');
  const layouts=mobile?lattices(b.frame):[];
  if(layouts.length===1)candidates.push('transport');
  const m=layouts[0];
  const plan=layouts.length===1?transport(m,r.budgets[0],true)??transport(m,r.budgets[0],false,
    m.boxes.length<=3&&m.pads.length===1?340000:85000):undefined;
  const selected=r.competitions.find(t=>t.ticket==='solo/1')?.kind;
  if(selected)assert(candidates.includes(selected));
  const reason=selected?'active':layouts.length>1||candidates.length>1?'ambiguous':
    !candidates.length?'unrecognised':m&&!plan?'noPath':'other';
  openings.push({code:r.code,allowed,before:grid(b),after:grid(next),action:a.action,point:a.point,reason,candidates,
    layouts:layouts.length,cargo:m?.boxes.length,pads:m?.pads.length,budget:r.budgets[0],selected});
 }finally{engine.close()}
}
assert.equal(openings.length,81);
openings.sort((a,b)=>a.code.localeCompare(b.code));
for(const reason of new Set(openings.map(a=>a.reason))){
 const rows=openings.filter(a=>a.reason===reason);
 console.log(reason,rows.length,rows.length<20?rows.map(t=>t.code):'');
}
writeFileSync(out,gzipSync(JSON.stringify(openings)));
