import test from 'node:test';
import assert from 'node:assert/strict';
import {read,reproduce} from '../../scripts/unified/indicator-transfer.mjs';
import {members,paired,audit} from '../../scripts/unified/indicator-report.mjs';

const file='docs/unified/evidence/U706b-transfer.json.gz';
const data=read(file);

test('the draw, all rotations and command-level paired contrasts reproduce',()=>{
  const summary=audit(data);
  assert.equal(summary.structures,64);
  assert.equal(summary.distinct,63);
  assert.deepEqual(summary.collisions,[]);
  const {tight,hidden,short,patient,repair}=summary;
  assert.deepEqual([tight,short,hidden,patient,repair].map(t=>[t.all.use.wins,t.all.cold.base,t.ceiling]),
    [[214,110,256],[108,108,126],[110,110,130],[200,200,256],[220,220,256]]);
  const match=tight.all.cold;
  assert.equal(match.gain,104);
  assert.equal(match.changes,match.after);
  assert.equal(match.loss,0);
  assert.equal(tight.costs.use.undo+tight.costs.use.reset,104);
  assert.equal(tight.costs.use.verified,104);
  assert.equal(tight.all.direct.changes,0);
  assert.equal(tight.all.reverse.base,6);
  const rows=members(data,'tight');
  const ab=k=>paired(rows,k).base;
  assert.equal(ab('use')-ab('fastest')-ab('cold')+ab('blindFast'),52);
  assert(!rows.some(({arms:a})=>a.use.credit&&!a.fastest.credit&&!a.cold.credit));
  assert.equal(ab('use')+ab('reverse'),2*ab('cold'));
});

test('verify both opposite continuations and the time of measurement on the withheld composition',()=>{
  const show=(cause,arm)=>reproduce(file,'leap-1','tight',1,cause,arm);
  const a=show(0,'use'),b=show(1,'use'),cold=show(0,'cold'),wrong=show(1,'reverse');
  assert.deepEqual(a[0].before,b[0].before);
  assert.deepEqual(a[0].after.response.change.after,[4,2]);
  assert.deepEqual(b[0].after.response.change.after,[2,4]);
  assert.deepEqual(a[1].before.action,{host:'undo'});
  assert.deepEqual(b[1].before.action,{d:6,p:[43,44]});
  assert.deepEqual([a,b,cold,wrong].map(t=>t.at(-1).after.response.credit),[true,true,false,false]);
  assert.equal(a[2].before.offer.restored.exact,true);
  assert.equal(a.length,6);
  assert.equal(b.length,4);
});
