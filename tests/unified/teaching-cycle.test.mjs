import assert from 'node:assert/strict';
import {test} from 'node:test';
import {read,digest} from '../../scripts/unified/harness.mjs';
import {reference,archive,citation} from '../../scripts/unified/teaching-sources.mjs';
import {prompt,study,loadBook,compare} from '../../scripts/unified/teaching-cycle.mjs';
import {landing,horizons} from '../../scripts/unified/teaching-claims.mjs';
const original=reference('CAVA'),book=loadBook('CAVA');

test('retrospective proposal cannot inspect return, later ticket or fork results',()=>{
  const before=prompt(original,0),other=structuredClone(original);
  other.decisions[0].reviews=null;
  other.decisions[0].outcome='credit';
  other.audit.rows[0].forks[0].frame='';
  other.trace.events[1].frame='';
  other.source.steps[0].after='';
  other.decisions[1]=null;
  assert.deepEqual(prompt(other,0),before);
  assert(!JSON.stringify(before).includes(original.source.steps[0].after));
});
test('all six levels have authored laws, reviewed implications and real costs',()=>{
  const proof=study(original,book,landing);
  assert.deepEqual(proof,read(archive+'decisions/CAVA.json.gz'));
  const {summary,events}=proof;
  assert.deepEqual([summary.decisions,summary.consultations,summary.rules,summary.forks],[83,83,26,243]);
  assert.equal(summary.tests.supported,585);
  assert.equal(events[2].proposal.proposals.find(t=>t.id==='complete-invitations').expected.length,5);
  assert.equal(events[61].proposal.facts.actions.filter(t=>!t.viable).length,3);
  const q=read(archive+'plans/CAVA.json.gz');
  assert.deepEqual(horizons(events),q.rows);
  assert.deepEqual(q.rows.filter(t=>!t.equal).map(t=>t.index),[37]);
  const [variant]=q.trials;
  assert(variant.exact&&variant.observations.at(-1).credit);
  assert.equal(variant.observations.length,12);
  assert.notEqual(digest(variant.trajectory[1]),digest(events[37].proposal.action.slice(1)));
});
test('a missed decision, forged credit or unavailable reading is rejected',()=>{
  const b=structuredClone(book);
  b.levels[0].program=b.levels[0].program.split(' ').slice(0,-1).join(' ');
  assert.throws(()=>study(original,b,landing));
  const other=structuredClone(original);
  other.audit.rows[0].after.won=1;
  assert.throws(()=>study(other,book,landing));
  assert.throws(()=>citation('DIM6',[1,3]));
  assert.throws(()=>citation('CAVA',[0,3]));
  assert.throws(()=>citation('CAVA',[5,25]));
});
test('a correct effect survives another refutation and a missing measurement stays open',()=>{
  const questions=['anchor','relay','surface'].map(id=>({id,expected:true}));
  const observations=[{id:'anchor',actual:true},{id:'relay',actual:false}];
  assert.deepEqual(compare(questions,observations).map(t=>t.status),['supported','refuted','open']);
  assert.throws(()=>compare([],[]));
  assert.throws(()=>compare(questions,observations.concat(observations)));
});
