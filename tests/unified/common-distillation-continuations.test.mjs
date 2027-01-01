import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {complete,coverage,audit,measure,useOfSupports} from '../../scripts/unified/distillation-continuations.mjs';
import {propose,judge} from '../../scripts/unified/distillation-interpretations.mjs';
import {source,asset} from '../../scripts/unified/service-order-verdict.mjs';
import {asset as before} from '../../scripts/unified/distillation-verdict.mjs';

const data=complete(asset,source),row=code=>data.find(t=>t.code===code);
test('reuse an older page only when the chosen action, needs, plan and public return agree',()=>{
  const {output,pages}=coverage(data,complete(before));
  assert.equal(output.length,10);
  assert.deepEqual(Object.keys(pages).sort(),['FT09-suite.md','SS02-suite.md','SS07-suite.md']);
  for(const [name,body]of Object.entries(pages))
    assert.equal(body,readFileSync('docs/unified/distillation/'+name,'utf8').replaceAll('\r\n','\n'));
  const sum=k=>output.reduce((n,t)=>n+t[k],0);
  assert.deepEqual(['steps','levels','confirmed','contradicted','noImage','missing','alternatives'].map(sum),
    [1921,68,1844,9,68,0,328]);
  assert.equal(output.flatMap(t=>t.parallel).length,4);
  assert.equal(output.flatMap(t=>t.widths).length,6);
});
test('the recorded trigger is a question, not a forecast of the extra effect',()=>{
  const {rows,episodes}=audit(row('SS07'));
  const breaks=rows.filter(t=>t.y.status==='démenti');
  assert.deepEqual(breaks.map(t=>t.i),[21,216,354,456]);
  for(const t of breaks){
    assert(t.c.test&&t.y.altered&&!t.resume);
    assert(rows[t.i].opening);
    assert.deepEqual(t.y.actual.agents,t.c.forecast.agents);
  }
  assert.equal(measure(rows).overlays,12);
  assert(rows[522].y.hidden&&!rows[523].y.hidden);
  assert.equal(rows.at(-1).c.need,'occuper 339');
  assert.deepEqual(episodes.flatMap(useOfSupports).filter(t=>!t.expected),
    [{at:21,site:152,expected:false,actor:25,load:undefined,again:26,disputed:undefined}]);
});
test('a local effect may be correct while its cause remains open or a second reader abstains',()=>{
  const {rows}=audit(row('FT09'));
  assert.deepEqual(rows.filter(t=>t.y.tie).map(t=>t.i),[63,64]);
  assert.equal(rows[62].y.secondary,1);
  assert.equal(rows[62].y.status,'accord');
  assert.equal(rows[62].c.rivals.length,1);
  assert.equal(rows[62].c.op,'(54,40)');
});
test('do not infer the terminal state and reject tampering with the chosen alternative',()=>{
  const r=row('SS02'),{episodes,rows}=audit(r);
  assert.equal(measure(rows).exact,494);
  assert.equal(episodes.flatMap(useOfSupports).filter(t=>t.again&&!t.disputed).length,19);
  const f=r.events[0],claim=propose(f.proof);
  assert.equal(judge(claim,f.review).status,'accord');
  const forged=structuredClone(f.proof);
  forged.project.premise.exact.outcome='invalid';
  assert.throws(()=>propose(forged));
  const final=r.events.at(-1),end=propose(final.proof);
  assert.equal(judge(end,final.review).status,'inconnu');
  assert.throws(()=>judge(end,{credit:true,reads:f.review.reads}));
});
