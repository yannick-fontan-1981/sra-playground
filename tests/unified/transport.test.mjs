import test from 'node:test';
import assert from 'node:assert/strict';
import { flow,transport,shiftCarrier } from '../../src/gsa/transport.mjs';
import { reveal,complete } from '../../src/gsa/conveyor.mjs';
import { readTransport,readLoads } from '../../src/gsa/transport-display.mjs';
import { orientations } from '../../src/gsa/visual-axes.mjs';

function line(n,x){
  const carriers=Array.from({length:n},(_,first)=>({first,y:first*4,size:1,lo:0,hi:6}));
  const links=carriers.slice(1).map((_,i)=>({from:i,to:i+1,x}));
  return {n,s:2,carriers,links,goals:[{k:n-1,want:1}]};
}

test('a receiver can enable an exchange and automatic flow can continue out of it',()=>{
  const s=line(4,2),p={x:[2,4,2,2],slots:[1,0,0,0]};
  const a={i:1,q:2},d=flow(s,p,a);
  assert.deepEqual(p.slots,[1,0,0,0]);
  assert.deepEqual(d.state.slots,[0,0,0,1]);
  assert.deepEqual(d.events.map(e=>e.b),[1,2,3]);
  assert(complete(s.goals,d.state));
  assert.deepEqual(flow(s,p,a,{oneHop:true}).state.slots,[0,1,0,0]);
  assert.deepEqual(shiftCarrier(s,p,1,2),[0,4]);
  assert.equal(shiftCarrier(s,p,1,3),undefined);
  assert.equal(shiftCarrier(s,p,1,8),undefined);
  assert.equal(shiftCarrier(s,p,1,4),undefined);
  assert.equal(transport(s,p,1).steps.length,1);
});

test('a concealed obligation requires an experiment before a symbol can be named',()=>{
  const s=line(2,6),p={x:[0,6],slots:[0,1]};
  s.links=[{from:1,to:0,x:6}];
  s.goals=[{k:1,want:-1}];
  const t=transport(s,p,2);
  assert(t.discover);
  assert.equal(t.steps.length,1);
  assert(!transport(s,p,2,{forward:true}));
  assert(!transport(s,p,2,{visibleOnly:true}));
  const moved=flow(s,p,t.steps[0]).state;
  assert.deepEqual(moved.slots,[1,0]);
  const past=reveal(s,{marks:[1,-1],forms:['r']});
  assert.deepEqual(past.discovered,[]);
  const observed=reveal(s,{marks:[1,2],forms:['r','q']});
  assert.deepEqual(observed.discovered,[{k:1,want:2}]);
  assert.deepEqual(observed.next.forms,['r','q']);
  assert.deepEqual(s.goals,[{k:1,want:-1}]);
  assert(!complete(observed.next.goals,moved));
  assert(!transport(observed.next,moved,8));
});

test('the cost of arranging both supports is charged once per displaced support',()=>{
  const s=line(2,4),p={x:[0,6],slots:[1,0]};
  assert.equal(transport(s,p,1),undefined);
  assert.equal(transport(s,p,3,{limit:0}),undefined);
  for(const elementary of [true,false]){
    const {steps}=transport(s,p,2,{elementary});
    assert.equal(steps.length,2);
    const next=steps.reduce((a,m)=>flow(s,a,m).state,p);
    assert.deepEqual(next.x,[4,4]);
    assert(complete(s.goals,next));
  }
});

test('ties, occupancy, cycles and absent routes do not fabricate or destroy material',()=>{
  const s=line(3,4),p={x:[2,4,4],slots:[1,2,3]};
  const step={i:0,q:4};
  assert.deepEqual(flow(s,p,step).state.slots,p.slots);
  s.links.push({from:2,to:0,x:4});
  assert.equal(flow(s,{...p,slots:[1,0,0]},step),undefined);
  assert.equal(transport({...s,links:[]},p,8),undefined);
});

// A synthetic diagram, configurable pitch and ink, with no reference
// to the evaluation corpus. The actuator has to traverse a rectangular
// field to relay a mark from the upper link to the lower one.
function diagram(r,offset){
  const s=2*r+1,b=Array.from({length:5*s},()=>Array(9*s).fill(0));
  const x=i=>i*s+r;
  const mark=(i,j,ink,fg,empty=false)=>{
    const cx=x(i),cy=x(j);
    for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){
      const border=Math.max(Math.abs(dx),Math.abs(dy))===r;
      b[cy+dy][cx+dx]=border?ink:empty||dx===dy?fg:ink;
    }
  };
  const arrow=(i,j)=>{
    const cx=x(i),cy=x(j);
    for(let d=-r;d<=r;d++)b[cy][cx+d]=4;
    for(let d=1;d<=r;d++){
      b[cy-d][cx]=4;
      b[cy+d][cx-d]=b[cy+d][cx+d]=4;
    }
  };
  const block=(i,j,empty)=>{
    const cx=x(i),cy=x(j);
    for(const d of [-1,1])b[cy+d].fill(6);
    for(const d of [-1,1]){
      for(let h=-r;h<=r;h++)for(let u=0;u<=r-Math.abs(h);u++){
        b[cy+h][cx+d*(s+u)]=2;
      }
    }
    mark(i,j,3,empty?0:1,empty);
  };
  mark(6,0,1,0);
  arrow(6,1);
  block(3,2,true);
  arrow(2,3);
  block(2,4,false);
  return b.map(row=>row.map(c=>(c+offset)%16));
}

test('same transfer in different orientations, palettes and pitches',()=>{
  for(const r of [2,3,4])for(const offset of [0,13]){
    for(const {local,point}of orientations(diagram(r,offset))){
      const s=readTransport(local);
      assert(s);
      const read=readLoads(local,s);
      let p=read.state;
      const route=transport(s,p,3);
      assert.equal(route.steps.length,2);
      const commands=[];
      for(const a of route.steps){
        commands.push(point(read.point(shiftCarrier(s,p,a.i,a.q))));
        p=flow(s,p,a).state;
      }
      assert(complete(s.goals,p));
      assert.deepEqual(commands,[[7*s.s+r,2*s.s+r],[s.s+r,2*s.s+r]]);
    }
  }
  const flat=Array.from({length:50},()=>Array(35).fill(1));
  assert.equal(readTransport(flat),undefined);
});
