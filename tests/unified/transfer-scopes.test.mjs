import test from 'node:test';
import assert from 'node:assert/strict';
import {neutral,removed,studentPolicy} from '../../scripts/unified/teaching-removals.mjs';
import {read,evidence,digest} from '../../scripts/unified/harness.mjs';
import {verifyBatches} from '../../scripts/unified/transfer-score.mjs';
import {trainingPacket} from '../../scripts/unified/panel.mjs';
import {indexWorld,configure,closed,transition,challenge,wins} from '../../src/gsa/factors/processes.mjs';

import {route} from '../../src/gsa/factors/routes.mjs';

function world(start={},size=7){
  const count=size*size;
  const axis=[[0,0],[0,-1],[0,1],[-1,0],[1,0]];
  const step=axis.map(([u,v])=>Int16Array.from({length:count},(_,i)=>{
    const x=i%size+u,y=Math.floor(i/size)+v;
    return x<0||x>=size||y<0||y>=size?-1:y*size+x;
  }));
  return indexWorld({count,step,w:size,h:size,water:new Uint8Array(count),wall:new Uint8Array(count),
    base:{agents:[24],turn:0,crates:[],mirrors:[],threats:[],bridges:[],...start},
    sites:[46],gates:[],conditions:[],reflectors:[]});
}
test('lateral carriers and mobile supports move in the projected region',()=>{
  const g=world({crates:[3,17,18],bridges:[31]});
  g.water[31]=g.water[32]=1;
  const x=transition(g,g.base,4,[{area:1}]);
  assert.deepEqual(x.crates,[3,18,19]);
  assert.deepEqual(x.bridges,[32]);
  assert.deepEqual(x.agents,[25]);
  assert.deepEqual(g.base.bridges,[31]);
  g.wall[25]=1;
  assert.equal(transition(g,g.base,4,[{area:1}]),undefined);
});

test('a barrier on a control can retain contact after displacement',()=>{
  const g=world({crates:[1]});
  const site={i:25,dir:2,key:8,layered:true,open:true};
  const other={i:33,open:false};
  const c={plates:[1,25],linked:[site,other]};
  for(const t of c.linked){t.condition=c;g.barrier[t.i]=t}
  g.conditions.push(c);
  configure(g,g.base,{op:'all'});
  const next=transition(g,g.base,4,[{}]);
  assert.deepEqual(next.agents,[32]);
  assert.deepEqual(next.covered,[25]);
  assert.equal(closed(next,site),true);
  assert.equal(closed(next,other),false);
  assert.equal(closed(g.base,site),false);
});

test('both sides of a projection contribute with different distances and ties',()=>{
  const g=world({mirrors:[24],agents:[10],crates:[25]});
  g.reflectors=[{directions:[1,4],incline:1}];
  let x=transition(g,g.base,5,[{}]);
  assert.deepEqual(x.agents,[26]);
  assert.deepEqual(x.crates,[17]);
  g.base.crates=[26];
  x=transition(g,g.base,5,[{}]);
  assert.deepEqual(x.agents,[26]);
  assert.deepEqual(x.crates,[10]);
});

test('withdrawal keeps a single student and does not touch the original evidence',()=>{
  const memory=[{inferences:[{op:'relative',contacts:[{from:[0,1]},{from:[1,0]}]},
    {op:'cohort'},{op:'syntax'}],roles:{}}];
  function withdraw(names){
    const policy='factoredneutralomit'+names+'atrelative';
    assert.equal(studentPolicy(policy),'factoredrelative');
    return neutral(memory,removed(policy))[0];
  }
  assert.deepEqual(withdraw('transverse').inferences[0].contacts,[{from:[1,0]}]);
  assert.deepEqual(withdraw('cohortplusrelative').inferences,[{op:'syntax'}]);
  assert.equal(withdraw('relative').roles,memory[0].roles);
  assert.throws(()=>withdraw('relativeplustransverse'));
  assert.throws(()=>withdraw('unknown'));
  assert.equal(memory[0].inferences[0].contacts.length,2);
});

test('removing either relation breaks the joint completion in the replayed contrast',async()=>{
  const {arms}=read(evidence+'U144b-results.json.gz');
  const rows=[];
  for(const a of arms){
    const [r]=verifyBatches(a,[['SS05']]).values();
    const packet=await trainingPacket(r.policy,r.code);
    assert.equal(digest(packet),r.memoryDigest);
    assert.equal(r.fingerprint,arms[0].manifest.fingerprint);
    rows.push(r);
  }
  const [none,group,motion,together,axial]=rows;
  assert.deepEqual(rows.map(t=>t.won),[0,0,5,8,0]);
  assert.equal(group.hash,none.hash);
  assert.equal(axial.hash,none.hash);
  assert.equal(together.won-group.won-motion.won+none.won,3);
  assert(together.intents[0].inference.lift);
  assert(together.intents[0].response.induced);
  assert(!axial.intents[0].inference.lift);
});

test('each selected body keeps its own interaction and the other role stays available',()=>{
  const g=world({agents:[15,29],crates:[16,30]});
  const rules=[{translation:true,from:[1,0]},{translation:true,from:[-1,0]}];
  const east=transition(g,g.base,4,rules);
  assert.deepEqual(east.agents,[16,29]);
  assert.deepEqual(east.crates,[17,30]);
  const switched=transition(g,east,-2,rules);
  assert.equal(switched.turn,1);
  const west=transition(g,switched,3,rules);
  assert.deepEqual(west.agents,[16,28]);
  assert.deepEqual(west.crates,[17,29]);
  assert.deepEqual(g.base.crates,[16,30]);
  assert.equal(transition(g,west,-2,rules),undefined);
});

test('a retractable surface can become a lasting crossing when a carrier rests on it',()=>{
  const g=world({agents:[8,23],crates:[24]});
  const gate={i:24,submerged:true,open:true};
  const c={plates:[8],linked:[gate]};
  g.conditions.push(c);g.barrier[24]=gate;gate.condition=c;
  configure(g,g.base,{op:'all'});
  const rules=[{},{}];
  const retracted=transition(g,g.base,4,rules);
  assert.deepEqual(retracted.bridges,[24]);
  assert.deepEqual(retracted.crates,[]);
  const second=transition(g,retracted,-2,rules);
  const across=transition(g,second,4,rules);
  assert.deepEqual(across.agents,[9,24]);
  assert.deepEqual(g.base.bridges,[]);
  const exposed={...g.base,crates:[],agents:[8,24]};
  assert.equal(transition(g,exposed,4,rules),undefined);
});

test('occlusion is revisable and an obstructed coupled projection is atomic',()=>{
  const g=world({mirrors:[24],agents:[10,35],crates:[25]});
  g.reflectors=[{directions:[1,4],incline:1}];
  const rules=[{},{}];
  const first=transition(g,g.base,5,rules);
  assert.deepEqual(first.agents,[10,35]);
  assert.deepEqual(first.crates,[17]);
  challenge(g,g.base,{...first,agents:[26,35]});
  assert.equal(g.simultaneous,true);
  const next=transition(g,g.base,5,rules);
  assert.deepEqual(next.agents,[26,35]);
  assert.deepEqual(next.crates,[17]);
  g.wall[26]=1;
  assert.equal(transition(g,g.base,5,rules),undefined);
  assert.deepEqual(g.base.crates,[25]);
});

test('a failed projection rules out that configuration while a new intercept remains testable',()=>{
  const g=world({mirrors:[24],agents:[10,35],crates:[25]});
  g.reflectors=[{directions:[1,4],incline:1}];
  const rules=[{},{}];
  challenge(g,g.base,g.base);
  assert.equal(transition(g,g.base,5,rules),undefined);
  const changed={...g.base,crates:[]};
  assert.deepEqual(transition(g,changed,5,rules).agents,[26,35]);
});

test('a joint route replays with selection in the budget and requires both destinations',()=>{
  const g=world({agents:[16,30]});
  g.sites=[18,32];
  const rules=[{},{}];
  assert.equal(route(g,g.base,rules,4,{menu:[1,2,3,4,6]}).path,undefined);
  const result=route(g,g.base,rules,5,{menu:[1,2,3,4,6]});
  let s=g.base;
  assert.equal(result.path.length,5);
  for(const v of result.path){
    assert.equal(wins(g,s),false);
    s=transition(g,s,v.command,rules);
    assert.deepEqual(s,v.edge.state);
  }
  assert.equal(wins(g,s),true);
});
