import {test} from 'node:test';
import assert from 'node:assert/strict';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {generation} from '../../src/gsa/knowledge/common/generation.mjs';
import {grids,project,coordinates,intervals} from '../../src/gsa/knowledge/common/affine-frames.mjs';
import {align} from '../../src/gsa/knowledge/common/inscribed-controls.mjs';
import {interpreter,relations,achieved,meanings} from '../../src/gsa/knowledge/common/reciprocal-steps.mjs';
import {synthesize} from '../../src/gsa/knowledge/common/repeated-protocols.mjs';
import {challenge,createBindings} from '../../src/gsa/knowledge/common/conditional-signs.mjs';
import {derive,asset} from '../../scripts/unified/transmission/series-teaching.mjs';
import {paired,contrast} from '../../scripts/unified/transmission/series.mjs';
import {read} from '../../scripts/unified/harness.mjs';

function room(values={}){
  const cost=measure({...initialEffort(),...values},{direct:true});
  return {cost,g:generation(cost,'unit')};
}
function mesh(step,extent,pitch){
  const points=[];
  for(let i=0;i<=extent[0]*pitch;i++)for(let j=0;j<=extent[1]*pitch;j++)
    if(!(i%pitch&&j%pitch))points.push(project(step,[-12,3],[i,j]));
  return points;
}

test('crossings fix the pitch independently of signs, sampling and origin',()=>{
  for(const basis of [[[2,1],[-2,1]],[[2,0],[0,3]],[[1,-2],[2,1]],[[1,0],[0,1]]]){
    for(const pitch of [2,4]){
      const {g}=room();
      const points=mesh(basis,[6,4],pitch);
      const boards=grids(points.toReversed(),g).filter(t=>t.supported===24);
      assert.equal(boards.length,1);
      const b=boards[0];
      assert.equal(b.sites.length,24);
      const expected=Array.from({length:24},(_,i)=>project(basis,[-12,3],[
        (Math.floor(i/4)+.5)*pitch,(i%4+.5)*pitch]));
      assert.deepEqual(new Set(b.sites.map(t=>t.p.join())),new Set(expected.map(t=>t.join())));
      assert.deepEqual(coordinates(b.origin,b.basis,b.origin),[0,0]);
      assert.equal(coordinates(b.origin,b.basis,b.sites[0].p),undefined);
    }
  }
  assert.deepEqual(intervals([[1,1],[1,1],[0,1],[3,2]],room().g),[]);
  assert.deepEqual(grids(Array.from({length:15},(_,i)=>[i,2*i]),room().g),[]);
  const {g}=room({edges:2});
  assert.deepEqual(grids(mesh([[1,0],[0,1]],[6,4],2),g),[]);
  assert(g.stats.cuts.includes('account'));
});

test('one common scale must explain every independently extracted direction',()=>{
  const data={across:0,base:[-10,3],cards:[[1,0],[-1,0],[0,2],[0,-2]].map(offset=>({offset}))};
  const board={basis:[[3,0],[0,6]],sites:[{p:[9,12]}]};
  assert.equal(align(data,board,room().g).scale,3);
  assert(!align(data,{...board,basis:[[3,0],[0,3]]},room().g));
  assert(!align({...data,base:[9,2]},board,room().g));
});

function issue(positions,words,danger=[],capacity=3){
  const {g,cost}=room();
  const sites=Array.from({length:6},(_,i)=>({p:[i,0]}));
  const cards=[{color:3,move:[1,0]},{color:2,move:[-1,0]}];
  const extras=[{color:4,form:'a'},{color:7,form:'b'}];
  const x={sites,basis:[[1,0],[0,1]],lookup:new Map(sites.map((t,i)=>[t.p.join(),i])),
    controls:{cards,extras},alphabet:new Map([...cards,...extras].map(t=>[t.color,t])),
    cards:[...cards,...extras],words,state:{sites:positions,sizes:words.map(w=>w.length),word:words[0]},
    capacity,danger:new Set(danger),witnessed:new Map()};
  Object.assign(x,relations(x,g));
  const roles=new Map([[4,'erode'],[7,'displace']]);
  return {x,g,cost,roles,run:interpreter(x,cost)};
}

test('interruption shortens a later reply, not the current call',()=>{
  const {x,run,roles}=issue([0,1],[[4],[3,3]]);
  const next=run.cycle(x.state,roles);
  assert.deepEqual(next.sizes,[1,1]);
  assert.deepEqual(next.sites,[0,2]);
  assert.deepEqual(x.state.sizes,[1,2]);
  assert(!achieved(next));
  const t=issue([0,1],[[7],[2]],[2]);
  assert(achieved(t.run.cycle(t.x.state,t.roles)));
});

test('order-sensitive programs do not pass on a convenient permutation',()=>{
  const {x,run,roles}=issue([0,1,2],[[4],[4,4],[4]]);
  const ends=[...run.outcomes(x.state,roles)];
  assert.equal(ends.length,2);
  assert.notDeepEqual(ends[0],ends[1]);
  assert(!run.verify(x.state,roles,1));
  const poor=room({search:1});
  const short=interpreter(x,poor.cost);
  assert(!short.verify(x.state,roles,1));
  assert(short.stats.cut);
});

test('a credit that an alternative also predicts does not identify that effect',()=>{
  const {x,cost,roles,g}=issue([0,1],[[4],[2]]);
  const rivals=challenge(x,roles,cost,g);
  assert.equal(rivals.trials.find(t=>t.color===4).alsoFinish,false);
  assert.equal(rivals.trials.find(t=>t.color===7).alsoFinish,true);
  const memory=createBindings();
  x.projection={finish:true,rivals};
  memory.settle(x,cost);
  memory.boundary(false);
  const saved=memory.read(g);
  assert.deepEqual(saved,[{color:4,role:'erode',form:'a'}]);
  assert.equal(meanings(x,saved,g,{})[0].roles.get(7),'displace');
  memory.boundary(true);
  assert.deepEqual(memory.read(g),[]);
});

test('construct, repeat and check an unseen program within the same account',()=>{
  const {x,roles,cost}=issue([0,2],[[],[2,2]],[],2);
  const out=synthesize(x,[{roles,penalty:0}],6,cost);
  assert(out.answer&&achieved(out.answer.states.at(-1)));
  assert(out.answer.ticks>0);
  const {spent}=cost.report();
  assert.equal(spent.search,out.stats.expanded);
  assert.equal(spent.walks,1);
  const {x:y,roles:q}=issue([0,5],[[],[3]],[],1);
  assert(!synthesize(y,[{roles:q}],2,room().cost).answer);
  assert(!synthesize(y,[{roles:q}],10,room({walks:0}).cost));
});

test('examiner provenance, new lessons and isolated room controls are separate',()=>{
  const data=read(asset);
  const {lessons,result}=derive(data.sources);
  assert.deepEqual(lessons,paired.active.lessons);
  assert.deepEqual(result,data.result);
  assert.deepEqual(contrast.neither.lessons,contrast.previous.lessons);
  assert.deepEqual(paired.active,paired.restart);
  assert.equal(paired.empty.lessons.length,0);
  assert(!JSON.stringify(lessons).includes('STCK'));
  assert.equal(lessons.length,contrast.previous.lessons.length+3);
});
