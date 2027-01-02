import {test} from 'node:test';
import assert from 'node:assert/strict';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {generation} from '../../src/gsa/knowledge/common/generation.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {readSurface,shift,sockets} from '../../src/gsa/knowledge/common/receiving-sites.mjs';
import {released,id,transport,search,accepts} from '../../src/gsa/knowledge/common/transport-clocks.mjs';
import {contrasts,appearance,revise,observe,continuity} from '../../src/gsa/knowledge/common/transport-evidence.mjs';
import {profiles,forecastServices,assemble} from '../../src/gsa/knowledge/common/obligation-profiles.mjs';
import {indexServices,seek} from '../../src/gsa/knowledge/common/service-properties.mjs';
import {derive,asset} from '../../scripts/unified/transmission/impulse-teaching.mjs';
import {paired,contrast} from '../../scripts/unified/transmission/impulses.mjs';
import {read} from '../../scripts/unified/harness.mjs';
function room(values={}){
  const cost=measure({...initialEffort(),...values},{direct:true});
  return {cost,g:generation(cost,'unit')};
}

// New examples unrelated to the native arrays.
function vacancy(unit=3,shiftX=3,shiftY=5){
  const view=['.........','.7...222.','.....8...','.....222.','...88....','.........'];
  const w=view[0].length*unit,h=view.length*unit;
  const rows=Array.from({length:h+shiftY+7},()=>Array(w+shiftX+8).fill(6));
  for(let y=-1;y<=h;y++)for(let x=-1;x<=w;x++){
    const c=x<0||y<0||x===w||y===h?9:view[Math.floor(y/unit)][Math.floor(x/unit)];
    rows[y+shiftY][x+shiftX]=c==='.'?3:Number(c);
  }
  return rows;
}
function situation(){
  return {w:7,h:3,inks:Array(21).fill(1),baseline:Array(21).fill(1),
    state:{roles:[{at:7,type:2}],obstructions:[]},solid:new Set([12]),seats:new Map([[11,{type:8}]]),
    change:new Map([[8,8]]),directions:[1,2,3,4]};
}
const law={cyclic:false,rest:true,drift:true,transmit:true,group:true,reflect:true};
test('infer offset, scale, bearing and actor independently of palette',()=>{
  for(const [n,x,y]of [[1,2,5],[2,5,3],[3,3,4],[4,4,3]]){
    const rows=vacancy(n,x,y);
    const s=scan(rows);
    const q=readSurface(s,room().g);
    assert(q);
    assert.deepEqual([q.x,q.y,q.w,q.h,q.scale],[x,y,9,6,n]);
    assert.equal(q.seats.size,1);
    assert.equal(q.seats.get(24).type,8);
    assert.equal(q.change.size,2);
    assert.deepEqual(q.start.roles,[{at:10,type:7}]);
    const mirror=scan(rows.map(r=>r.toReversed().map(v=>15-v)));
    const q2=readSurface(mirror,room().g);
    assert.equal(q2.seats.get(20).type,7);
    assert.deepEqual(q2.start.roles,[{at:16,type:8}]);
  }
});
test('an incomplete outline, a covered entrance and a detached sign do not establish a seat',()=>{
  const q={w:3,h:3,empty:0,outside:4,inks:[1,1,1,1,0,1,0,0,0]};
  assert.equal(sockets(q,room().g).seats.size,1);
  for(const [i,v]of [[0,0],[7,1],[1,0]]){const inks=q.inks.with(i,v);assert(!sockets({...q,inks},room().g))}
  assert.equal(shift(q,4,1,0),5);
  assert.equal(shift(q,3,-1,0),-1);
  assert.equal(shift(q,3,-1,0,true),5);
});
test('a strict majority admits a second marking but does not infer it from a tie',()=>{
  const rows=vacancy(2);
  const x=readSurface(scan(rows),room().g),marks=[];
  rows[x.y][x.x]=8;
  assert.deepEqual(observe(scan(rows),x,room().g,marks),x.inks);
  assert.deepEqual(marks,[{at:0,dominant:3,other:[[8,1]]}]);
  rows[x.y][x.x+1]=8;
  assert.equal(observe(scan(rows),x,room().g),undefined);
});
test('simultaneous clearance cannot rely on an occupied cycle',()=>{
  assert.deepEqual([...released([10,11,12],[11,12,13])].sort(),[0,1,2]);
  assert.equal(released([1,2,3],[2,3,1]).size,0);
  assert.equal(released([10,11],[11,-1]).size,0);
  const x=situation();
  x.state.roles.push({at:8,type:2});
  assert.deepEqual(transport(x,x.state,4,law).roles.map(t=>t.at),[10,11]);
});
test('a change in transit can be required or detrimental and may expire at the wrong moment',()=>{
  const x=situation();
  const keep=transport(x,x.state,4,{...law,transmit:false});
  const change=transport(x,x.state,4,law);
  assert(!accepts(x,keep.roles[0],law));
  assert(accepts(x,change.roles[0],law));
  assert.notEqual(id(keep),id(change));
  x.seats.set(11,{type:2});
  assert(accepts(x,keep.roles[0],law));
  assert(!accepts(x,change.roles[0],law));
});
test('an autonomous interval need not repeat with the internal travel steps',()=>{
  const x=situation(),h={left:5,top:0,width:1,height:1,dx:1,dy:0,type:4,label:2,offset:[0,0]};
  x.state.obstructions.push(h);
  const after=transport(x,x.state,4,law);
  assert.equal(after.roles[0].at,11);
  assert.equal(after.obstructions[0].left,6);
  assert.equal(transport(x,after,4,law).obstructions[0].left,5);
  h.left=1;h.dx=0;h.dy=1;
  assert.equal(transport(x,x.state,4,law),undefined);
  assert(transport(x,x.state,4,{...law,drift:false}));
});
test('a changed prediction revises a single discriminated premise, with no ambiguous credit',()=>{
  const x=situation();
  x.law=law;x.granted={rest:true};x.remembered={};
  const s=transport(x,x.state,4,law),other=transport(x,x.state,4,{...law,rest:false});
  x.projection={step:{after:s},...contrasts(x,s,4,room().g,{})};
  assert.equal(x.projection.alternatives.length,1);
  const observed=appearance(x,other);
  const double={...x,projection:{...x.projection,alternatives:Array(2).fill(x.projection.alternatives[0])}};
  assert.equal(revise(double,observed,room().g,{}),undefined);
  const r=revise(x,observed,room().g,{});
  assert.equal(r.revision.changed,'rest');
  assert.equal(x.law.rest,false);
  assert.equal(x.state.roles[0].at,8);
  const memory=continuity();
  memory.settle(x,room().cost);
  memory.boundary(false);
  assert.deepEqual(memory.load(),{});
  x.projection.finish=true;
  memory.settle(x,room().cost);
  memory.boundary(false);
  assert.deepEqual(memory.load(),{rest:false});
  memory.boundary(true);
  assert.deepEqual(memory.load(),{});
});
test('unaddressed capacity and clearance questions change partners or abstain',()=>{
  const x=situation();
  const choose=(control={},v=x)=>{
    const {cost,g}=room();
    v.state.obstructions=[{dx:1,dy:0}];
    return forecastServices(v,law,{cost},g,control);
  };
  const link=choose();
  assert.deepEqual(link.selected,['replace','evolving','receive']);
  assert.equal(link.queries[1].offers.find(t=>t.source==='overlay').state,'incompatible');
  assert.equal(link.queries[1].offers.find(t=>t.source==='overlay').exception,'phase');
  assert.deepEqual(choose({reverseProfiles:true}).selected,link.selected);
  assert(!choose({inheritedProjection:true}).supported);
  assert(!choose({withholdProjection:true}).supported);
  x.seats.set(11,{type:2});
  assert.deepEqual(choose().selected,['carry','evolving','receive']);
  x.seats.set(11,{type:5});
  assert(!choose().supported);
});
test('index supports reverse lookup and an unlisted alternative preserving the same scope',()=>{
  const {cost,g}=room(),base=profiles();
  const donor=base.find(k=>k.id==='replace'),consumer=base.find(k=>k.id==='receive');
  const extra={...donor,id:'other-role',assumptions:['available']};
  const pool=indexServices(base.concat(extra),cost);
  const context={vacancies:'established',places:'established',available:'established',
    'stable-footprint':'established'};
  const q=seek(pool.index,{ability:extra.id,context},cost);
  assert.deepEqual(q.supported.map(t=>t.consumer),[consumer.id]);
  const r=assemble(pool.index,consumer.effect,context,cost,g);
  assert.deepEqual(r.selected,['other-role','stationary','receive']);
  context.available='expired';
  assert(!assemble(pool.index,consumer.effect,context,cost,g).supported);
  const short=room({edges:1});
  assert(!indexServices(base,short.cost).index);
});
test('an unreachable claim is not proof of a different boundary and does not reset the meter',()=>{
  const {cost,g}=room(),x=situation();
  x.seats.set(11,{type:5});
  const a=search(x,x.state,law,{cost,remaining:4},g);
  assert.equal(a.stop,'no-connected-future');
  const left=cost.budget.search;
  const b=search(x,x.state,{...law,cyclic:true},{cost,remaining:4},g);
  assert.equal(b.stop,'no-connected-future');
  assert(cost.budget.search<left);
  assert.equal(cost.budget.walks,6);
});
test('the course omits observations and controls and the previous condition is matched',()=>{
  const a=read(asset),{result,lessons}=derive(a.sources);
  assert.deepEqual(result,a.result);
  assert.deepEqual(lessons,paired.active.lessons);
  assert.deepEqual(contrast.neither,contrast.previous);
  assert.deepEqual(contrast.combined,paired.active);
  assert.equal(result.cases.filter(t=>t.checked).length,69);
  assert.equal(lessons.length,40);
});
