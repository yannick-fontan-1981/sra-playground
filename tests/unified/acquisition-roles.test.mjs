import test from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {Acquisition,newAlternatives} from '../../src/gsa/factors/instrument-discovery.mjs';
import {newParticipants} from '../../src/gsa/factors/acquisition-roles.mjs';
import {investigationRoute} from '../../src/gsa/factors/temporal-uses.mjs';

function state({present=false,moved=false,isolated=false,removed=false,turn=false,hue=0}={}){
  const cells=Array.from({length:22},(_,i)=>Array(28).fill(i<15?0:6));
  for(const y of [17,18]){
    cells[y].fill(5,3,7);
    if(present)cells[y].fill(9,16,19);
  }
  if(present)cells[19].fill(9,16,19);
  if(present&&isolated)for(const y of [17,18,19]){cells[y].fill(6,16,19);cells[y].fill(9,0,3)}
  if(removed)cells[18][17]=4;
  cells[5][2]=moved?1:2;cells[5][3]=moved?2:1;
  const pixels=cells.map(row=>row.map(v=>(v+hue)%16));
  const s=scan(turn?pixels[0].map((_,x)=>pixels.map(r=>r[x]).reverse()):pixels);
  const at=c=>s.inks.get((c+hue)%16)[0],subject=at(5);
  return {s,b:{actor:at(2),field:at(0),channels:1,signatures:[{subject,role:String(subject.point)}]}};
}
test('a new command can differ in form yet share the place of appearance',()=>{
  for(const turn of [false,true])for(const hue of [0,2]){
    const opts={turn,hue};
    const prior=state(opts),next=state({...opts,present:true,moved:true});
    assert(!newAlternatives(prior.s,next.s,prior.b).length);
    const items=newParticipants(prior.s,next.s,prior.b,next.b);
    assert.equal(items.length,1);
    assert.deepEqual(items[0].revision,['appearance']);
    const q=new Acquisition(undefined,newParticipants);
    const end=String(next.b.actor.p);q.focus=end;
    const out=q.after(prior.s,next.s,prior.b,next.b,end);
    assert.equal(out.channels,2);assert(q.extensions.has(items[0].role));
    assert(!q.tested.has(items[0].role));
    q.boundary();assert(!q.extensions.size);
    const partial=state({...opts,removed:true}),side=state({...opts,present:true,isolated:true});
    assert.deepEqual(newParticipants(partial.s,next.s,partial.b,next.b),[]);
    assert.deepEqual(newParticipants(next.s,next.s,next.b,next.b),[]);
    assert.deepEqual(newParticipants(prior.s,side.s,prior.b,side.b),[]);
  }
});

test('an unreachable end permits an investigation only with an affordable complete route',()=>{
  const make=(x,v)=>({p:[x,0],id:x+',0',open:v===1,samples:Array.isArray(v)?v:[v,v]});
  const items=new Map([1,0,1,[2,3],0,1].map((v,i)=>[i+',0',make(i,v)]));
  const options={field:{items,start:'0,0',target:'5,0',stride:1},menu:[3,4,6],links:new Map(),
    blocked:new Set(),background:0,barred:new Set(),dormant:[],remaining:5,channels:[
      {ids:['1,0'],input:'turn',index:0,states:[['0.0'],['1.1']],transient:0,period:2}
    ]};
  const t=investigationRoute(options,new Set());
  assert.equal(t.best.interest,'3,0');
  assert.deepEqual(t.best.steps,['turn',4,4,4]);
  assert(!investigationRoute(options,new Set(['3,0'])).best);
  assert(!investigationRoute({...options,remaining:4},new Set()).best);
  assert(!investigationRoute({...options,channels:[]},new Set()).best);
  assert(!items.get('3,0').open);
});

import {repeatedSubjects} from '../../src/gsa/factors/repeated-subjects.mjs';
test('component identity distinguishes one subject seen twice from identical but separate inscriptions',()=>{
  for(const turn of [false,true])for(const scale of [1,2]){
    const r=Array.from({length:20},()=>Array(22).fill(0));
    for(let y=2;y<8;y++){r[y][3]=3;r[y][4]=4}
    for(const y of [2,3,5,6]){r[y][10]=3;r[y][11]=4}
    r[13].fill(1,3,5);r[14].fill(1,3,5);
    const a=turn?r[0].map((_,i)=>r.map(line=>line[i])):r;
    const repeat=l=>l.flatMap(t=>Array(scale).fill(t));
    const scene=scan(repeat(a.map(repeat))),actor=scene.inks.get(1)[0],field=scene.inks.get(0)[0];
    const records=[[3,2],[3,4],[3,6],[10,2],[10,5],[3,13],[18,14]].map(([x,y],i)=>{
      const p=(turn?[y,x]:[x,y]).map(k=>scale*k+scale-1);
      return [String(i),{p,id:String(i),open:false,samples:[3,4]}];
    });
    const frame={start:'5',target:'6',items:new Map(records),stride:2*scale};
    assert.deepEqual(repeatedSubjects(scene,{actor,field},frame),new Set(['0','1','2']));
  }
});
