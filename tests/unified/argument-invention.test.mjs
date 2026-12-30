import test from 'node:test';
import assert from 'node:assert/strict';
import {inventChanges,commonEdits,effectsOf} from '../../src/gsa/factors/argument-invention.mjs';
import {possibleNeeds,retainVariants} from '../../src/gsa/factors/next-requirements.mjs';
import {inventory} from '../../scripts/unified/assumption-inventory.mjs';
import {library,sources,generate,run} from '../../scripts/unified/assumption-comparison.mjs';
import {read,evidence,digest} from '../../scripts/unified/harness.mjs';

const protocol=read(evidence+'U427b-protocol.json');
const sample={values:[1,2],law:{remove:[1],add:[3]}};

test('the constructor accepts the initial inputs alone and never mutates them',()=>{
  const unchanged=structuredClone(sample);
  const options=inventChanges('difference',sample);
  assert.deepEqual(sample,unchanged);
  assert(options.tested<=protocol.trials);
  assert(options.options.some(t=>t.term!=='values'));
  assert.throws(()=>inventChanges('difference',{...sample,expected:[]}),/anonymous/);
});
test('changing a hidden outcome cannot alter generation for its own example',()=>{
  const rows=library(),q=rows[0];
  const result=()=>{
    const donors=sources(rows,q);
    const memory=donors.flatMap(r=>effectsOf(r.c.formula,r.first,r.second));
    return digest(generate(q.c.formula,q.first,memory,protocol,true));
  };
  const before=result();
  q.contrast=[-320];q.expected=[-599];q.second={values:[0],law:{}};
  assert.equal(result(),before);
});
test('same fold, inverse relationship or same opening is not a donor',()=>{
  const x={c:{from:'x',to:'y',formula:'difference'},fold:0,code:1,first:sample};
  const y={...x,c:{...x.c,from:'i',to:'j'},fold:1,code:2,
    first:{values:[0],law:{}},second:{values:[1],law:{}}};
  const forbidden=[{...y,fold:0},{...y,code:1},{...y,first:sample},{...y,second:sample},
    {...y,c:{from:'y',to:'x'}}];
  assert.deepEqual(sources([y,...forbidden],x),[y]);
  const changed=effectsOf('difference',sample,{...sample,law:{...sample.law,add:[39482]}});
  assert(!JSON.stringify(changed).includes('39482'));
  assert.equal(typeof commonEdits(changed),'function');
});
test('the same immediate outcome allows persistent and temporary rights',()=>{
  const effects=possibleNeeds('set',[2,4],[4,5]);
  assert.deepEqual(effects.map(t=>t.direction),['lose','gain']);
  assert(effects.every(t=>t.temporary[0]===t.persistent[0]&&t.temporary[1]!==t.persistent[1]));
  assert.deepEqual(possibleNeeds('set',[1,2],[2,1]),[]);
  assert.deepEqual(possibleNeeds('partition',[0,0,1],[8,8,9]),[]);
  const s=inventChanges('difference',sample),n=retainVariants('difference',s,4);
  assert(n.kept.every(t=>s.options.includes(t)));
});
test('the complete historical comparison reproduces exactly and preserves the limits of inquiry',()=>{
  const report=inventory(library().map(t=>t.c));
  assert.equal(report.settings.all,341);
  assert.equal(report.inquiry.kinds.reasoning,538);
  assert.equal(report.inquiry.kinds.boundary+report.inquiry.kinds['read-only'],206);
  const result=run(),published=read(evidence+'U427c-contrasts.json.gz');
  assert.equal(digest(result),digest(published.equal));
  for(const sample of result.results){
    const arms=Object.values(sample.arms);
    assert.equal(new Set(arms.map(t=>t.tested)).size,1);
    assert(arms.every(t=>t.offered<=protocol.keep&&t.tested<=protocol.trials));
    assert(arms.every(t=>t.hit>=t.terms&&t.terms>=t.exact&&t.hit>=t.selected));
  }
});
