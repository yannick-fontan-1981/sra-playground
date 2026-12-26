import test from 'node:test';
import assert from 'node:assert/strict';
import {read,evidence,digest} from '../../scripts/unified/harness.mjs';
import {prequential} from '../../scripts/unified/graduate-motion.mjs';
import {Comparisons,anticipate} from '../../src/gsa/factors/contact-evidence.mjs';
import {indexWorld,identify} from '../../src/gsa/factors/processes.mjs';
import {perimeter} from '../../src/gsa/factors/perimeter.mjs';
import {tiles} from '../../src/gsa/factors/tiling.mjs';
import {parts} from '../../src/gsa/factors/facets.mjs';

test('an actor reveals a partly occluded field on selection, a fixed decoration has no onset',()=>{
  const w=33,rows=Array.from({length:w},()=>Array(w).fill(1));
  rows[16][16]=5;
  const before=structuredClone(rows);
  for(let i=10;i<=22;i+=3){
    rows[9][i]=rows[23][i]=8;
    if(i<17)rows[i][9]=rows[i][23]=8;
  }
  const m=tiles({w,h:w,rows},3,[0,0]),a=m.at([5,5]);
  parts(a);
  assert.equal(perimeter(m,a,undefined,rows),undefined);
  const ring=perimeter(m,a,undefined,before);
  assert.equal(ring.radius,2);assert.equal(ring.tone,8);assert.equal(ring.onset,true);
});
test('evidence survives ties, cannot leak between actors or be multiplied by replaying a state',()=>{
  const law=new Comparisons(),w=11,n=w*w;
  const base={turn:0,agents:[60],crates:[61,62],mirrors:[],threats:[],bridges:[]};
  const step=[0,-w,w,-1,1].map(v=>Array.from({length:n},(_,i)=>i+v));
  const g=indexWorld({base,w,h:w,count:n,step,gates:[],conditions:[],wall:[],water:[]});
  const next={...base,agents:[61],crates:[62,63]};
  const variants=anticipate(g,base,4);
  for(let i=0;i<3;i++)law.check('a',variants,next,identify(base));
  assert.deepEqual(law.best('a'),['chain']);
  assert.equal(law.revision('a'),undefined);
  law.record('b',['push','chain']);law.record('b',[]);
  assert.deepEqual(law.best('b'),['push','chain']);
  law.check('a',anticipate(g,next,4),{...next,agents:[62],crates:[63,64]},identify(next));
  assert.equal(law.revision('a').translation,true);
  assert.equal(law.revision('a',{area:1}),undefined);
  assert.deepEqual(law.best('b'),['push','chain']);
});
test('scope follows the selected actor, both missing forecasts remain recorded before revision',()=>{
  const a=read(evidence+'U148i-fields.json.gz');
  assert.equal(digest(a.tests),a.proof);
  assert.equal(a.tests.length,24);
  const source=read(evidence+'U148c-results.json.gz').arms[3].rows;
  assert.equal(a.source,source.find(r=>r.code==='SS05').hash);
  for(const t of a.tests){
    assert.notEqual(t.code,'SS05');
    assert.equal(t.opening,source.find(r=>r.code===t.code).opening);
    for(const row of t.rows){
      const actor=t.actors.find(u=>u.j===row.j);
      assert.equal(!!actor.outline,row.visible);
      assert.equal(row.extent,actor.outline??a.radius);
      if(row.reconstruction)assert(row.revealed?.length);
      if(row.visible&&row.followed!==undefined)assert.equal(row.followed,true);
    }
  }
  const rows=a.tests.flatMap(t=>t.rows.filter(r=>r.matches));
  assert.equal(rows.filter(r=>r.visible&&r.evidence>0).length,a.positive.positive);
  assert.equal(rows.filter(r=>!r.visible&&r.evidence>0).length,0);
  assert.equal(rows.filter(r=>r.visible&&!r.matches.length&&r.reconstruction).length,2);
  assert(a.tests.some(t=>t.actors.some(r=>r.j>0&&r.onset&&r.sides<4)));
  assert(a.negative.negative>0);
});
test('directional experiments are scored before updating and never train on forks',()=>{
  const a=read(evidence+'U148h-motion.json.gz');
  assert.equal(digest(a.tests),a.proof);
  const aggregate=[];
  for(const t of a.tests){
    const sheet=read('docs/unified/distillation/graduates/'+t.code+'.json');
    assert.equal(sheet.source,t.source);
    assert.equal(sheet.levels.length,t.levels.length);
    for(const {level,step} of sheet.levels)assert.equal(t.rows[t.levels[level-1].i+step-1].l,level);
    if(!t.law)continue;
    const law=prequential(t.levels,t.rows);
    assert.deepEqual(law,t.law);
    const stripped=prequential(t.levels,t.rows.map(x=>({...x,branches:[]})));
    assert.deepEqual(stripped.flips,law.flips);
    assert.deepEqual(stripped.primary,law.primary);
    if(t.levels.some(l=>l.tones.length>1))aggregate.push(law);
  }
  assert.equal(aggregate.length,3);
  for(const arm of ['primary','alternative']){
    const sum=field=>aggregate.reduce((s,t)=>s+t[arm][field],0);
    assert(sum('local')>sum('common'));
    assert(sum('local')<sum('total'));
  }
});
