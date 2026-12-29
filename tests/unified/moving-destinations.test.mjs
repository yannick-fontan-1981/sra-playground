import test from 'node:test';
import assert from 'node:assert/strict';
import {orderedDestinations,plausibleSites,beginSites,reviseSites,goalStats,
  movingDestinations,proposeSites} from '../../src/gsa/factors/moving-destinations.mjs';
import {wins} from '../../src/gsa/factors/processes.mjs';
import {tiles} from '../../src/gsa/factors/tiling.mjs';
import {emblems} from '../../src/gsa/factors/marks.mjs';
import {annotate} from '../../src/gsa/factors/facets.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {read,evidence} from '../../scripts/unified/harness.mjs';

test('a tie is never resolved by position in the input at a shortlisting boundary',()=>{
  const rows=[.8,.7,.6,.6,.4].map((combined,i)=>({combined,t:{i}}));
  const take=xs=>plausibleSites(orderedDestinations(xs)).map(x=>x.t.i);
  assert.deepEqual(take(rows),[0,1]);assert.deepEqual(take(rows.slice().reverse()),[0,1]);
  assert.deepEqual(take(rows.slice(2)),[2,3]);
  assert.deepEqual(take(Array.from({length:4},()=>rows[1])),[]);
  assert.deepEqual(take([{combined:.5,t:{}},{combined:.9,t:{flat:true}}]),[]);
  assert.throws(()=>plausibleSites(rows,0));
});
function scene(paint=x=>x){
  const s=scan(Array.from({length:15},(_,y)=>Array.from({length:15},(_,x)=>paint(
    x===7&&y===7?2:x===4&&y===4?5:x===10&&y===10?7:0))));
  const m=annotate(emblems(tiles(s,3,[0,0])));
  const active=m.at([2,2]),fragment=active.fragments.find(r=>r.n===1);
  return {m,active,tracked:{tag:fragment.tag,tone:fragment.tone}};
}
const tree=belief=>({belief,yes:3,no:3});
const priors={receiving:{credit:{local:tree(.7),site:tree(.6)}},
  destinations:{parts:tree(.65),position:tree(.65),site:tree(.65)}};
test('a tracked participant can suggest two possible ends without inventing a common hue or a second body',()=>{
  const first=scene(),menu=[1,2,3,4];
  const flags={movingGoals:true,movingCounts:goalStats(),movingPriors:priors};
  const a=proposeSites(first,menu,first.m.cells,flags);
  assert.equal(a.sites.length,2);assert.equal(a.hue,undefined);assert.equal(a.alternatives,true);
  const known={hue:4,sites:[{i:1}]};
  assert.equal(proposeSites(first,menu,first.m.cells,flags,known),known);
  assert.equal(proposeSites({...first,tracked:undefined},menu,first.m.cells,flags),undefined);
  const project=v=>movingDestinations(v,menu,priors).map(({t:_,...value})=>value);
  assert.deepEqual(project(first),project(scene(x=>9-x)));
});
test('a failed claim retires only the visited site and a later local change reopens that question',()=>{
  const counts=goalStats();
  const board=(...codes)=>({cells:codes.map(code=>({code}))});
  const g={m:board('body','one','two','vacant'),sites:[1,2],frame:{dock:{origin:'movement'}}};
  const state=beginSites(g,counts);
  const p=i=>({agents:[i]});
  assert.equal(wins(g,p(1)),true);assert.equal(wins(g,p(2)),true);
  reviseSites(state,g,p(0),p(1),board('vacant','body','two','vacant'));
  assert.equal(wins(g,p(1)),false);assert.equal(wins(g,p(2)),true);
  reviseSites(state,g,p(1),p(0),board('body','floor','two','vacant'));
  assert.equal(counts.supports,1);assert.equal(counts.reopened,0);
  reviseSites(state,g,p(0),p(0),board('body','floor','two','clock'));
  assert.deepEqual(g.sites,[2]);
  reviseSites(state,g,p(0),p(2),board('vacant','altered','body','clock'));
  assert.deepEqual(g.sites,[1]);assert.equal(counts.reopened,1);
  const end=reviseSites(state,g,p(2),p(1),board('vacant','body','floor','clock'));
  assert.equal(end.exhausted,true);assert.equal(counts.visits,3);
  assert.equal(beginSites({...g,frame:{dock:{origin:'vacancy'}}},counts),undefined);
});
test('openings, moving nominations and simulator assignments have a common held-out reference',()=>{
  const a=read(evidence+'U402a-views.json'),b=read(evidence+'U402b-destinations.json'),
    c=read(evidence+'U402c-models.json');
  assert.equal(a.source,b.source);assert.equal(a.source,c.source);
  assert.equal(a.rows.length,b.totals.queried);assert.equal(c.cases.length,3*a.rows.length);
  for(const r of Object.values(c.results))for(const t of [r.prior,r.gap]){
    assert.equal(t.n,t.available+t.unknown);
    assert.equal(t.available,t.hit+t.other);
  }
  assert.equal(c.results.keep.gap.hit,a.recovered.target);
});