import test from 'node:test';
import assert from 'node:assert/strict';
import {episode,replay} from '../../scripts/unified/correspondence-episode.mjs';
import {problems} from '../../scripts/unified/correspondence-silence.mjs';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {restrict} from '../../src/gsa/knowledge/common/binding-domains.mjs';

const c=()=>measure(initialEffort());
function tooLarge(){
  const accepts=Array.from({length:513},(_,i)=>!!i);
  // Inject the original oversized table at the frozen examiner boundary.
  const cost=c(),ask=cost.q.ask;
  cost.q.ask=(name,args,source)=>ask(name,{...args,'binding.roles':accepts.map(x=>[Number(x)])},source);
  return restrict(513,[{accepts,weight:1}],cost);
}
test('the frozen reader may fail at 513 rows and the examiner cannot attribute a credit',()=>{
  const factory=()=>({consider:tooLarge});
  const args=[problems.base,'horizontal',factory,{}];
  assert.throws(()=>episode(...args),/Invalid value for rows/);
  const r=episode(...args,{isolateRows:true});
  assert.deepEqual(r.failed,{reason:'invalid-binding-rows',at:1});
  assert(!r.credit&&r.stop==='exception'&&!r.actions.length);
  replay(...args.slice(0,2),r);
});
test('unrelated errors always leave the examiner',()=>{
  const thrower=()=>({consider(){throw Error('Invalid value for rows')}});
  assert.throws(()=>episode(problems.base,'horizontal',thrower,{},{isolateRows:true}));
});