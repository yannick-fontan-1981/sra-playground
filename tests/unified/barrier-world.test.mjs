import test from 'node:test';
import assert from 'node:assert/strict';
import { construct,device,scene,sample,shortest,laws,allowance } from '../../scripts/unified/barrier-world.mjs';
import { cohort,identicalPast,registration } from '../../scripts/unified/barrier-assay.mjs';
import { digest } from '../../scripts/unified/harness.mjs';
import { openingShape } from '../../scripts/unified/partition.mjs';

const map=construct('unit');
test('a test sees only legal buttons and the same visual evidence before intervening',()=>{
  const {w,opening}=map;
  const [a,b,foil]=w.controls;
  function probe(mark,stage){
    const from=mark%w.n?mark-1:mark+1;
    return laws.map(law=>{
      const {transition}=device(w,law);
      return transition([from,stage],from<mark?4:3);
    });
  }
  for(const law of laws){
    const env=scene(w,law);
    const {frame,...shown}=env.send({type:'load'});
    assert.deepEqual(shown,{availableActionIds:[1,2,3,4],level:1,levelsCompleted:0,levelCount:1,state:'NOT_FINISHED'});
    assert.equal(digest(frame),opening);
    assert.throws(()=>env.send({type:'load'}));
    assert.throws(()=>env.send({type:'action',actionId:5}));
    env.close();
  }
  const stages=rows=>rows.map(t=>t[1]);
  assert.deepEqual(stages(probe(a,0)),[2,1,0,0]);
  assert.deepEqual(stages(probe(b,0)),[0,0,2,1]);
  assert.deepEqual(stages(probe(foil,0)),[0,0,0,0]);
  assert.equal(probe(a,1)[3][1],2);
  assert.equal(probe(b,1)[1][1],2);
});

test('reachability is bounded independently of the policy, including both contact orders',()=>{
  // Independent exhaustive search by breadth layers, with path reconstruction.
  const {w,depths}=map;
  for(const [i,law]of laws.entries()){
    const {transition}=device(w,law);
    const seen=new Set();
    let paths=[{p:[w.actor,0],path:[]}];
    for(let depth=0;depth<depths[i];depth++){
      assert(!paths.some(x=>x.p[0]===w.target));
      paths=paths.flatMap(({p,path})=>[1,2,3,4].flatMap(a=>{
        const next=transition(p,a);
        if(seen.has(next.join()))return [];
        seen.add(next.join());
        return [{p:next,path:path.concat(a)}];
      }));
    }
    const success=paths.find(x=>x.p[0]===w.target);
    assert(success);
    assert.equal(depths[i],shortest(w,law));
    assert(success.path.length<=allowance*3/4);
    const env=scene(w,law);
    env.send({type:'load'});
    for(const [j,actionId]of success.path.entries()){
      const result=env.send({type:'action',actionId});
      assert.equal(result.state,j===success.path.length-1?'WIN':'NOT_FINISHED');
    }
    assert.throws(()=>env.send({type:'action',actionId:1}));
  }
});

test('construction and blind cohorts exclude repetitions and transformed equivalents',()=>{
  const first=sample('construction',6);
  const second=cohort('a'.repeat(40),3);
  for(const id of ['shape','layout'])assert.equal(new Set([...first,...second].map(t=>t[id])).size,9);
  const q=first[0],frame=device(q.w,laws[0]).draw([q.w.actor,0]);
  const turned=frame[0].map((_,x)=>frame.map(row=>15-row[x]).reverse());
  assert.equal(openingShape(turned),q.shape);
  assert.throws(()=>cohort('construction',7));
  assert.throws(()=>cohort('development',1));
  assert.throws(()=>registration('a'.repeat(40),2));
  assert.throws(()=>registration('a'.repeat(40),24,['analogicalaccess']));
});

test('paired decisions must agree through the first distinct response, including the probe',()=>{
  const a={opening:'shared',steps:[{action:2,after:'same'},{action:4,point:{},after:'open'},{action:3}]};
  const b=structuredClone(a);
  b.steps[1].after='closed';
  b.steps[2].action=1;
  assert.equal(identicalPast(a,b),2);
  b.steps[1].action=1;
  assert.throws(()=>identicalPast(a,b));
  assert.throws(()=>identicalPast(a,{...a,steps:a.steps.slice(0,1)}));
});
