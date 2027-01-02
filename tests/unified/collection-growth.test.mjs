import {test} from 'node:test';
import assert from 'node:assert/strict';
import {read} from '../../scripts/unified/harness.mjs';
import {asset} from '../../scripts/unified/transmission/collection-growth.mjs';

const dir='docs/unified/evidence/U896d-';
const {comparison,links,extra,inverse}=read(asset);
const result=read(dir+'cases.json.gz').report.combined;
const observed=read(dir+'observations.json.gz');

test('one admission changed, no extrapolation to a reserved or untreated start',()=>{
  assert.equal(comparison.same,39);
  assert.equal(comparison.totals.complete,32);
  assert.equal(comparison.totals.reached,222);
  assert.equal(comparison.totals.steps,5189);

  assert.equal(extra.declarations.length,47);
  assert.deepEqual(comparison.addressed,[{code:'MEMO',collections:60,transformations:27},
    {code:'REWI',collections:0,transformations:0}]);
  assert.deepEqual(links.map(t=>t.contrasts[0].delta),[4,4,4,5,3,0,1,4,4,0,0,0]);
  assert.equal(links[0].id,'L62');
  assert(links.slice(9).every(t=>t.contrasts[0].same&&!t.independent));
  assert.equal(inverse.filter(t=>!t.closed).length,8);
  assert(inverse.find(t=>t.code==='MEMO').closed);
  assert.deepEqual(result.effects.map(t=>t.code),['DICO','REWI','REWI','REWI','REWI','REWI']);
});
test('membership, attention and evidence of progress are independently measured',()=>{
  const old=read('docs/unified/evidence/U896b-observations.json.gz');
  assert.equal(observed.pairs,767);
  assert.deepEqual([old.mask,old.role],[[2,3,4,5,6],[3,4,5,6]]);
  assert.deepEqual([observed.mask,observed.role],[[],[]]);
  assert.deepEqual(observed.student.proof,old.student.proof);
  assert.deepEqual(result.linkAudit.reads.outer.origin,old.mask);
  assert.deepEqual(result.linkAudit.reads.outerblind.role,old.role);
  assert.deepEqual(result.evidence.obscured,[59]);
  assert.equal(result.evidence.others.length,48);
  assert.equal(result.evidence.connections.length,54);
  const rows=Object.fromEntries(comparison.consulted.map(t=>[t.arm,t.rows]));
  assert.equal(rows.combined.filter(x=>x.selected.includes('transform')).length,27);
  assert.equal(rows.combined.filter(x=>x.measured).length,54);
  assert(rows.assume.every(t=>!t.measured));
  assert(rows.direct.every(t=>!t.queried&&t.issued));
});
test('a change of command need not cause a difference on the next public picture',()=>{
  const s=result.source;
  assert.equal(s.previous.first,1);
  assert.equal(s.previous.firstReturn,23);
  assert.equal(s.choice.first,23);
  assert.equal(s.absent.first,23);
  assert.equal(s.all.firstReturn,26);
  assert.equal(s.visible.firstReturn,60);
  assert.equal(s.exact.won,3);
  assert.equal(s.size.won,4);
  assert.equal(s.partial.won,1);
  assert.equal(s.late.won,2);
  assert.equal(s.direct.first,null);
  assert(s.direct.tests<s.combined.tests);
  assert.deepEqual(result.interaction,{colourAndOrientation:1,colourAndSize:0,orientationAndSize:0,three:2});
  assert.deepEqual(result.cube.combined.enabled,['colour','orientation','size']);
});
