import test from 'node:test';
import assert from 'node:assert/strict';
import {scan,key} from '../../src/gsa/factors/scene.mjs';
import {tiles,inner,frameByDeparture} from '../../src/gsa/factors/tiling.mjs';
import {learnSpace,orient,pursuit,lit,expectedCount} from '../../src/gsa/factors/passages.mjs';
import {Spatial} from '../../src/gsa/factors/spatial.mjs';
import {bindings} from '../../src/gsa/factors/links.mjs';
import {fluents,complete,transition,siteId} from '../../src/gsa/factors/completion.mjs';

// Random access to a small artificial display. The panel is not aligned
// with the periodic samples and can lie on any side after transformation.
function board(stride,phase,pos,enabled=false){
  const size=11*stride,rows=Array.from({length:size},()=>Array(size).fill(1));
  const patch=(x,y,rim,content)=>{
    for(let j=0;j<stride;j++)for(let i=0;i<stride;i++)
      rows[y+j][x+i]=!i||!j||i===stride-1||j===stride-1?rim:content;
  };
  for(let a=0;a<7;a++)for(let b=0;b<6;b++){
    const x=a*stride+phase,y=b*stride+phase;
    patch(x,y,4,9);
    if((a===3||a===5)&&b===4){
      patch(x,y,8,2);rows[y+1][x+1]=12;
      rows[y+2][x+(a===3?0:stride-1)]=6;
    }else if(a===6&&b===1)patch(x,y,5,7);
    else if(key(pos)===key([a,b]))rows[y+2][x+2]=15;
  }
  for(const offset of [1,4]){
    const x=offset*stride+1,y=9*stride;
    patch(x,y,enabled?11:10,2);rows[y+1][x+1]=12;
  }
  return rows;
}
test('replication of a vacated tile determines spacing and origin across changes of scale',()=>{
  for(const stride of [4,5,7])for(const phase of [1,3]){
    const s=scan(board(stride,phase,[3,2]));
    const from=[2*stride+phase+2,2*stride+phase+2],to=[from[0]+stride,from[1]];
    const a=frameByDeparture(s,stride,from,to);
    assert.deepEqual(a.map.phase,[phase,phase]);
    assert(a.board.floor.length>=30);
    assert.equal(tiles(s,1),undefined);
    assert.equal(frameByDeparture(s,stride,to,to),undefined);
  }
});
test('a matched exterior display supplies predicted joint progress, including repeated exposure',()=>{
  const stage=(pos,lit=false)=>scan(board(5,2,pos,lit));
  const before=stage([1,2]),after=stage([2,2]);
  const r=learnSpace(before,after,{d:4});
  assert(r);
  const h=orient(r,after,[1,2,3,4]);
  assert.equal(h.reading.open.length,2);
  assert.equal(h.reading.targets.length,1);
  const [entry,other]=h.reading.open;
  const target=h.reading.targets[0];
  const laws=new Map(),names=fluents();
  complete(names,laws,h.reading.open.map(siteId),siteId(target));
  const relays=bindings(new Map(),new Map(),h,laws);
  const exit=relays.get(entry);
  assert.deepEqual(exit.p,[6,4]);
  assert.equal(expectedCount(h,entry,exit),2);
  assert(!transition({at:2,flags:0n},{to:siteId(target)},laws));
  const next=transition({at:2,flags:0n},{to:siteId(entry)},laws);
  assert.equal(next.state.at,siteId(exit));
  assert(transition(next.state,{to:siteId(target)},laws));
  const n=stage(exit.p,true);
  assert.equal(lit(r,after),0);assert.equal(lit(r,n),2);
  assert.equal(h.area.hit(pursuit(h.reading,n).p),exit);
  r.visits.add(key(other.source));
  assert.equal(expectedCount(h,entry,exit),2);
});
test('a blocked outlet invalidates only the corresponding direction',()=>{
  const make=(id,vector)=>({id,p:[id,0],label:'cue',core:{vector}});
  const [u,v]=[make(1,[-1,0]),make(3,[1,0])],w=make(4);
  const h={area:{get:([x])=>x===4?w:undefined},reading:{related:[u,v]}};
  const laws=new Map();
  const links=bindings(new Map(),new Map(),h,laws);
  assert.equal(links.get(u),w);
  assert(!links.has(v));
  assert(!transition({at:4,flags:0n},{to:v.id},laws));
  assert.equal(transition({at:0,flags:0n},{to:u.id},laws).state.at,w.id);
  const grid=[[2,2,2],[2,8,2],[2,2,2]];
  assert.equal(inner(grid).vector,undefined);
});
test('a contradicted counter loses its constraint independently of the spatial correspondence',()=>{
  const scene=pos=>scan(board(5,2,pos));
  const previous=scene([1,2]),current=scene([2,2]);
  const trace=learnSpace(previous,current,{d:4});
  const menu=[1,2,3,4],offer=orient(trace,current,menu);
  const cell=offer.reading.open[0];
  const redirect=bindings(new Map(),new Map(),offer,new Map()).get(cell);
  const memory=new Spatial();
  const proposal={cell,offer,redirect};
  assert.equal(memory.reconsider(proposal,current),undefined);
  assert.deepEqual(memory.reconsider(proposal,scene(redirect.p)),{count:2,read:0});
  const updated=orient(trace,current,menu);
  assert.equal(updated.reading.open.length,0);
  assert.equal(updated.reading.related.length,2);
  assert.equal(updated.reading.targets.length,1);
});

test('the shape alignment and the exposed support are independent sources of the origin',()=>{
  for(const d of [4,5,7])for(const p of [0,1,3]){
    const s=scan(board(d,p,[3,2]));
    const from=[2*d+p+2,2*d+p+2],to=[from[0]+d,from[1]];
    const reference=tiles(s,d);
    for(const staticOff of [false,true])for(const motionOff of [false,true]){
      const origins={staticOff,motionOff,fitted:0,nonzero:0,attempts:0,possible:0,refined:0};
      s.gridAudit={origins};
      const initial=tiles(s,d),alignment=staticOff?0:p;
      assert.deepEqual(initial.phase,[alignment,alignment]);
      assert.deepEqual(initial.estimates,reference.estimates);
      // A third independent source can still supply its own explicit offset.
      assert.deepEqual(tiles(s,d,[1,2]).phase,[1,2]);
      const result=frameByDeparture(s,d,from,to);
      const final=staticOff&&motionOff?0:p;
      assert.deepEqual(result.map.phase,[final,final]);
      assert.deepEqual(origins,{staticOff,motionOff,fitted:2,nonzero:p?2:0,
        attempts:1,possible:1,refined:+(alignment!==final)});
    }
  }
});

test('offset withdrawals preserve the contact and replication guards',()=>{
  const s=scan(board(5,2,[3,2]));
  for(const staticOff of [false,true])for(const motionOff of [false,true]){
    const audit={staticOff,motionOff,fitted:0,nonzero:0,attempts:0,possible:0,refined:0};
    s.gridAudit={origins:audit};
    assert.equal(frameByDeparture(s,5,[12,12],[12,12]),undefined);
    assert.equal(frameByDeparture(s,5,[-2,-2],[15,15]),undefined);
    assert.equal(audit.possible,0);
    assert.equal(audit.attempts,2);
  }
});

test('both offset interventions can be crossed without changing exposure to other grids',async()=>{
  const {configuration}=await import('../../src/gsa/factors/agent.mjs');
  for(const a of [false,true])for(const b of [false,true]){
    const suffix=(a?'tileorigin':'')+(b?'departureorigin':'');
    const flags=configuration('factoredregisters'+(suffix?'without'+suffix:''));
    assert.equal(flags.noTileOrigin,a);
    assert.equal(flags.noDepartureOrigin,b);
    assert.equal(flags.noGridFrames,false);
  }
});
