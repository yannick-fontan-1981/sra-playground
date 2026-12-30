import test from 'node:test';
import assert from 'node:assert/strict';
import {learnClauses,clauseScore,examples} from '../../src/gsa/factors/qualified-preference.mjs';
import {menuRows,select} from '../../scripts/unified/qualifier-menus.mjs';
import {compile,learn} from '../../scripts/unified/learn-qualifiers.mjs';

const a='prior/near',b='prior/inside';
const row=(win,...conditions)=>({win,conditions});
const g=[[row(true,a,b),row(false,a),row(false,b)],[row(true),row(false,a),row(false,b)]];
test('a qualification distinguishes a balanced interaction across sources',()=>{
  const simple=learnClauses([g,g]);
  const joint=learnClauses([g,g],{joint:true});
  assert.equal(simple.clauses.length,0);
  assert.equal(joint.clauses[0].terms.length,2);
  const f=clauseScore(joint);
  assert(f([a,b])>f([b])&&f([])>f([a]));
  const reversed=g.toReversed().map(t=>t.toReversed());
  assert.deepEqual(learnClauses([reversed,g],{joint:true}).clauses,joint.clauses);
  assert.equal(learnClauses([g],{joint:true}).clauses.length,0);
  assert.throws(()=>learnClauses([[ [row(true,'prior/color/green'),row(false,a)] ]]));
  assert.throws(()=>clauseScore({clauses:[{weight:2,terms:['game/42']}]}));
});
test('mass is shared among menus and each polarity without counting one-sided tables',()=>{
  const {pairs}=examples([g,[g[0],g[1],g[1],[row(true),row(true,a)]]]);
  for(const source of [0,1])
    assert(Math.abs(1-pairs.filter(r=>r.source===source).reduce((s,t)=>s+t.weight,0))<1e-9);
  const opposite=g.map(t=>t.map(c=>({...c,win:!c.win})));
  assert.equal(learnClauses([g,g,opposite,opposite],{joint:true}).clauses.length,0);
});
test('old unoffered controls may be genuinely suggested by a new menu, never appended for free',()=>{
  const items=[{c:{d:1}},{c:{d:6,p:[2,7]}},{c:{d:6,p:[5,3]}}];
  const rows=items.map((_,i)=>({teacher:i===1,offered:i!==1}));
  const found=menuRows(items,rows,[items[2].c,items[1].c]);
  assert.deepEqual(found.map(t=>[t.teacher,t.offered]),[[false,true],[true,true]]);
  assert(!menuRows(items,rows,[items[0].c]).some(t=>t.teacher));
  assert.throws(()=>menuRows(items,rows,[items[0].c,items[0].c]));
  assert.throws(()=>menuRows(items,rows,[{d:5}]));
});
test('neither the outcome nor the original choice can change any ordering',()=>{
  const lookup=compile(learn([],{}));
  const rows=[false,true,false].map((win,i)=>({offered:true,prior:{first:[a],chain:[b],sweep:[a,b]},
    teacher:win,win,point:i===2,repeat:i===0}));
  const pick=rows=>Object.values(select(lookup,{rows}).selected).map(t=>t.best);
  const before=pick(rows);
  assert.deepEqual(before,pick(rows.map(t=>({...t,win:!t.win,teacher:!t.teacher}))));
  assert.deepEqual(before.slice(-2),[[0],[2]]);
});
