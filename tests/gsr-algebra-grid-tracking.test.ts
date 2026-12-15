import test from 'node:test';
import assert from 'node:assert/strict';
import { forcedPairs, gridTracking, trackingLimits } from '../src/sic/algebra/grid-tracking.ts';
import type { PixelBox } from '../src/logos-engine/v6-native-observer.ts';
import { tracker } from '../docs/diagnostics/gsr-algebra/06/transfer.mjs';

const point=(x:number,y:number):PixelBox=>[x,y,x,y];
const blank=()=>Array.from({length:20},()=>Array<number>(20).fill(4));

test('only assignments shared by every optimum survive, independently of enumeration order',()=>{
  const cells=Array.from({length:6},(_,i)=>point(i%3,Math.floor(i/3)));
  const triples:PixelBox[][]=[];
  for(const [i,a] of cells.entries()) for(const [j,b] of cells.entries()) if(j>i)
    for(const c of cells.slice(j+1)) triples.push([a,b,c]);
  const orders=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
  for(const left of triples)for(const choice of triples){
    const right=[...choice].reverse();
    const costs=orders.map(order=>left.reduce((n,a,i)=>{
      const b=right[order[i]!]!;
      return n+Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1]);
    },0));
    const best=orders.filter((_,i)=>costs[i]===Math.min(...costs));
    const actual=forcedPairs(left,right);
    for(const i of [0,1,2]){
      const matches=new Set(best.map(order=>order[i]));
      assert.equal(actual.get(i),matches.size===1?best[0]![i]:undefined);
    }
  }
  assert.equal(forcedPairs(cells,cells.slice(1)).size,0);
  const large=Array(trackingLimits.maxCopies+1).fill(point(0,0));
  assert.equal(forcedPairs(large,large).size,0);
});

test('a moving twin retains its own track, an ambiguous crossing or disappearance breaks it',()=>{
  const detector=gridTracking();
  const pair=(a:number[],b?:number[])=>{
    const rows=blank();
    rows[a[1]!]![a[0]!]=9;
    if(b)rows[b[1]!]![b[0]!]=9;
    return detector.locate(rows);
  };
  const left=pair([3,6],[13,6]),right=pair([5,6],[13,6]);
  const moving=detector.focus(left,right)!;
  assert.deepEqual(left.get(moving),point(3,6));
  assert.deepEqual(right.get(moving),point(5,6));
  const tie=pair([9,2],[9,10]);
  assert.equal(detector.focus(right,tie,moving),undefined);
  assert.ok([...tie.keys()].every(k=>!right.has(k)));
  const missing=pair([9,2]);
  assert.ok([...missing.keys()].every(k=>!tie.has(k)));
  detector.reset();
  assert.ok([...pair([9,2]).keys()].every(k=>!missing.has(k)));
});

test('a multicolour turn in place is not a translation, even after changing palette and location',()=>{
  for(const [base,ink,tip] of [[5,1,2],[11,10,0]] as const){
    const detector=gridTracking();
    const sprite=(x:number,heading:number)=>{
      const rows=blank(),y=base;
      rows[y]![x]=ink;
      [[0,-1],[1,0],[0,1],[-1,0]].forEach(([dx,dy],i)=>rows[y+dy!]![x+dx!]=i===heading?tip:ink);
      return detector.locate(rows);
    };
    const start=sprite(base,0),moved=sprite(base+2,0),turned=sprite(base+2,1);
    const role=detector.focus(start,moved)!;
    assert.ok(role);
    assert.equal(detector.focus(moved,turned,role),role);
    assert.deepEqual(moved.get(role),turned.get(role));
    assert.equal(detector.focus(moved,turned),undefined);
  }
});

test('a shared shift binds an enclosed marker but never chooses between independent movers',()=>{
  const detector=gridTracking();
  const nested=(x:number)=>{
    const rows=blank();
    for(let j=2;j<=6;j++)for(let i=x;i<x+5;i++)rows[j]![i]=1;
    rows[4]![x+2]=0;
    return detector.locate(rows);
  };
  const a=nested(2),b=nested(5);
  assert.deepEqual(b.get(detector.focus(a,b)!),point(7,4));
  const before=new Map([['a',point(0,1)],['b',point(5,0)]]);
  const after=new Map([['a',point(1,1)],['b',point(6,0)]]);
  assert.equal(detector.focus(before,after),undefined);
  assert.equal(detector.focus(before,after,'b'),'b');
});

test('the native observation scope clears a learned motion before the next level',()=>{
  const observer=tracker(gridTracking());
  const room=(x:number)=>{
    const frame=blank();frame[8]![x]=6;
    return {frame,level:1,levelsCompleted:0,state:'NOT_FINISHED'};
  };
  const prepare=(i:number,epoch=1)=>observer.prepare({id:String(i),actionRef:'ACTION4',
    observationRef:'room:epoch:'+epoch+':revision:'+i},room(i));
  prepare(1).end(room(2));
  prepare(2).end(room(3));
  assert.deepEqual(prepare(3).issued.predicted,{x:4,y:8});
  assert.equal(prepare(3,2).issued.predicted,undefined);
});
