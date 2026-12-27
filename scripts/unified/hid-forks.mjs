// Planned off-policy tests from a public prefix of a graduated path.
// The expected signatures and action history are confined to the evaluator.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { read,save,digest } from './harness.mjs';
import { bench,pixels,signature } from './interventions.mjs';
import { loadRegister,verifiedSources } from './graduate-register.mjs';
import { dispatcher } from '../hid/native.mjs';
import { transition } from '../hid/guided.mjs';

export function step(input,b) {
  const [action,x,y]=input;
  if(typeof action==='string') assert(['undo','reset'].includes(action));
  else assert(b.availableActionIds.includes(action));
  if(action!==6) {assert.equal(input.length,1);return {action};}
  assert(input.length===3&&Number.isInteger(x)&&Number.isInteger(y)&&
    x>=0&&y>=0&&y<b.frame.length&&x<b.frame[y].length);
  return {action,point:{x,y}};
}

export async function probe(m,{start,until,question,trials},h) {
  assert(Number.isSafeInteger(start)&&start>=1&&Number.isSafeInteger(until)&&
    until>=start&&until<=m.steps.length);
  assert(question&&trials.length&&trials.every(t=>t.name&&t.expect&&t.actions.length));
  const {costs,prefix,advance,call}=bench(h,m);
  const first=await prefix(start-1);
  const before=signature(first);
  let ref=first;
  for(let i=start-1;i<until;i++) {
    assert.equal(ref.levelsCompleted,first.levelsCompleted);
    ref=await advance(i);
  }
  const outcomes=[];
  for (const trial of trials) {
    let b=await prefix(start-1);
    assert.equal(signature(b),before);
    const results=[];
    for(const a of trial.actions) {
      const next=await call(step(a,b));
      results.push({...transition(b,next),frame:pixels(next),w:next.frame[0].length});
      b=next;
      if(b.levelsCompleted!==first.levelsCompleted||b.state!=='NOT_FINISHED') break;
    }
    const credit=b.levelsCompleted>first.levelsCompleted;
    outcomes.push({name:trial.name,credit,results,identical:signature(b)===signature(ref)});
  }
  return {before,after:signature(ref),referenceCredit:ref.levelsCompleted>first.levelsCompleted,
    level:first.level,outcomes,costs};
}

export async function run(m,design) {
  assert.equal(m.code,design.code);
  assert.equal(m.hash,design.source);
  const h=dispatcher(m.seed);
  try {
    const results=[];
    for(const plan of design.plans) results.push(await probe(m,plan,h));
    return {design,results,proof:digest([design,results])};
  } finally { h.close(); }
}
if(import.meta.main) {
  const [mode,input,out]=process.argv.slice(2);
  assert(['--write','--check'].includes(mode));
  const design=mode==='--write'?read(input):read(input).design;
  const rows=loadRegister().filter(t=>t.code===design.code);
  assert.equal(rows.length,1);
  const [m]=verifiedSources(rows),data=await run(m,design);
  if(mode==='--write') { assert(out&&!existsSync(out)); save(out,data); }
  else assert.deepEqual(read(input),data);
  for(const t of data.results) console.log(design.code,t.level,'prefix attempts',t.costs.repeated,
    'reference',t.referenceCredit,'variants',t.outcomes.map(r=>r.name+'='+Number(r.credit)+'/'+r.results.length).join(','));
  console.log(data.proof);
}
