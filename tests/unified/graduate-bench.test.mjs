import assert from 'node:assert/strict';
import {test} from 'node:test';
import {sources,questions} from '../../scripts/unified/graduate-bench.mjs';
import {archive,reviewCase} from '../../scripts/unified/graduate-archive.mjs';
import {read,digest} from '../../scripts/unified/harness.mjs';
test('a counterfactual uses a different legal command and only its public prefix',()=>{
  const s={state:'NOT_FINISHED',frame:[[1,1],[2,3]],availableActionIds:[6]};
  const original={action:6,point:{x:0,y:0}};
  const q=questions(s,original,original,0);
  assert.deepEqual(q.map(t=>t.kind),['same-tone','boundary']);
  assert.deepEqual(questions({...s,state:'GAME_OVER'},original,undefined,0),[]);
  const d=questions({...s,availableActionIds:[1,3,4]},{action:1},undefined,0);
  assert(d.length&&d.every(t=>[3,4].includes(t.command.action)));
});
test('the archive detects a modified comparison even if its wrapper was re-hashed',()=>{
  const {cases,summary}=read(archive);
  assert.equal(cases.length,27);
  assert.equal(summary.total.steps,4581);
  const {trace,audit,code}=cases.find(r=>r.audit.rows[0].forks.length);
  const source=sources.find(r=>r.code===code);
  reviewCase(source,trace,audit);
  const t=audit.rows[0].forks[0];
  t.result.hash='substituted';
  audit.proof=digest(audit.rows);
  assert.throws(()=>reviewCase(source,trace,audit));
});
