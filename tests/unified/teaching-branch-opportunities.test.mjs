import test from 'node:test';
import assert from 'node:assert/strict';
import {survey,openings,predicates} from '../../src/gsa/factors/branch-opportunities.mjs';
import {estimates,fields} from '../../src/gsa/factors/branch-ranking.mjs';
import {render,forecast} from '../../src/gsa/factors/displaced-image.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {episode} from '../../src/gsa/factors/effects.mjs';
import {encode} from '../../src/gsa/factors/induction.mjs';

test('opportunities can be missed, regained and reached through irreversible jumps',()=>{
  const next={s:{go:'a',take:'t'},a:{go:'b',turn:'c'},b:{go:'d',take:'x'},d:{go:'a'}};
  const table=survey('s',['go','take','turn'],5,{
    step:(v,d)=>next[v]?.[d],side:(a,b)=>a!==b,read:(x,cost)=>x+cost});
  const {path,before}=table.get('go');
  assert.deepEqual(before,['take']);
  assert.deepEqual(path.map(t=>t.value),['a1','b2','d3','a4','b5']);
  assert.deepEqual(path[0].closed,['take']);
  assert.deepEqual(path[0].opened,['turn']);
  assert.deepEqual(path[1].closed,[]);
  assert.equal(table.get('take').path.length,1);
  assert.equal(table.has('turn'),false);
});
test('survey supports nonspatial stages, alternating costs and one-time deadlines',()=>{
  const table=survey(0,['wait','commit'],9,{step:(t,d)=>d==='wait'?t<4?t+1:null:t===2?0:null,
    side:(a,b)=>a!==b,read:t=>[4,-2,9,1,4][t]});
  assert.deepEqual(table.get('wait').path.map(t=>[t.value,...t.opened]),[[-2],[9,'commit'],[1],[4]]);
});
const make=(ink=1)=>scan(['00000000','00000000','00100020','00000000','00000000'].map(t=>[...t].map(c=>+c===1?ink:+c)));
const subjects=s=>[{t:s.objects.find(t=>t.x===2),confidence:1,rate:1,sign:[1,1],observation:{floor:new Map([[0,5]])}}];
test('route predicates tolerate relabelling, unordered choices and unsupported input',()=>{
  const sample=(ink,menu)=>{
    const s=make(ink),e=episode(),b=subjects(s);
    const guess=forecast(e,s,b);
    const table=openings(e,s,b,new Map(menu.map(d=>[d,guess(d)])),[4,4]);
    for(const [d,v]of table){
      assert(v.length>=1&&v.length<=8);
      assert.equal(!!(v.mask&1),d===4);
      assert.equal(!!(v.mask&2),d===3);
      assert.deepEqual(render(s,b,guess(d).next),guess(d).rows);
    }
    return table;
  };
  const a=sample(1,[1,2,3,4,6]);
  assert.equal(a.size,4);
  assert.deepEqual(a,sample(8,[4,3,2,1]));
  assert.equal(openings(episode(),make(),[],new Map()),undefined);
});
test('one vote and one decision tree agree under permutation without inventing a tie break',()=>{
  const leaf=belief=>({belief,no:3,yes:4});
  const rank=estimates({tree:{...leaf(.5),test:'unseen',then:leaf(.75),else:leaf(.25)},votes:[['route.unseen',1]]});
  const zeros=fields.slice(1).map(()=>0);
  const terms=[[null,[zeros,zeros]],[null,null]];
  const a={mask:encode({unseen:true},predicates)},b={mask:0};
  const scores=options=>rank({options,terms},true);
  const u=scores([a,b]),v=scores([b,a]);
  assert.deepEqual(u.proofs,[['unseen'],['!unseen']]);
  assert(u.votes[0]>u.votes[1]&&u.tree[0]>u.tree[1]);
  assert.deepEqual(u.common,[...v.common].reverse());
  assert.equal(...scores([b,b]).common);
  assert.throws(()=>estimates({tree:leaf(2),votes:[]}));
  assert.throws(()=>estimates({tree:leaf(.5),votes:[['origin',1]]}));
});
