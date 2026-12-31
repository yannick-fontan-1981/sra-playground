import assert from 'node:assert/strict';
import {test} from 'node:test';
import {opening,watch,settle,continuity} from '../../src/gsa/knowledge/common/continuity.mjs';

const centers=[[0,0],[1,0],[2,0],[3,0]];
const state=(at,proxy=true)=>({agents:[at,proxy?3:0],boxes:[proxy?[]:[3]]});
const role=(from,entry,until)=>({actor:0,via:1,beyond:2,from,entry,until,
  tests:[{kind:'occupant',site:3,seen:true}]});
const first=()=>({at:0,centers,now:state(0),path:[state(1,false),state(2,false)],windows:[role(0,0,1)]});
const middle=()=>({at:1,centers,now:state(1,false),path:[state(2,false)],windows:[role(1,1,1)]});
const exit=()=>({at:2,centers,now:state(2,false),path:[],windows:[]});

test('no status, clock expiry, proposed command or feedback can establish passage',()=>{
  const evidence={frame:{centers},prior:state(0),scope:{states:first().path}};
  const x={actor:0,via:[1,0],beyond:[2,0],from:0,entry:0,until:1,
    supports:[{kind:'occupant',at:[3,0],present:true}]};
  const map=q=>opening(evidence,{items:[q],at:0},0);
  assert.deepEqual(map(x),map({...x,id:'x',state:'maintain',visited:true,
    status:'crossed',open:false,command:{d:4},predictions:[{op:4}]}));
  const observer=watch();
  const f=map(x);
  const decisions=observer.observe(f);
  assert.equal(settle(f,decisions,undefined)[0].passage,'unknown');
  evidence.prior.agents[0]=3;
  assert.equal(f.now.agents[0],0);
});

test('a new window can start after entry, even when another duty was tracked',()=>{
  const a=first();a.windows=[];
  const t=watch();t.observe(a);
  const b=middle(),d=t.observe(b);
  assert.equal(d[0].knownBefore,false);
  assert.equal(settle(b,d,exit())[0].passage,'crossed');
  assert.equal(t.observe(exit()).length,0);
  const x=watch({forgetEntry:true});x.observe(a);
  assert.equal(settle(b,x.observe(b),exit())[0].passage,'unproven');
});

test('entry belongs to an actor in one continuous frame, not to a site',()=>{
  for(const variant of ['boundary','changed-origin','other','missing']){
    const a=first(),b=middle();
    if(variant==='other')a.now.agents=[1,0];
    if(variant==='changed-origin')a.centers=['x',...centers.slice(1)];
    const t=watch();t.observe(a);
    if(variant==='missing')t.observe();
    if(variant==='boundary')t.boundary();
    assert.equal(settle(b,t.observe(b),exit())[0].passage,'unproven');
  }
});

test('leaving by the same side is not crossing and a wait keeps its approach',()=>{
  const a=first();a.now=state(2);
  const b=middle(),t=watch();
  t.observe(a);const d=t.observe(b);
  assert.equal(d[0].plan.route,'aligned');
  assert.equal(d[0].verdict,'retreat');
  assert.equal(settle(b,d,exit())[0].passage,'returned');
  const q={...b,at:2,windows:[role(2,2,2)]},z={...exit(),at:3};
  assert.equal(settle(b,d,q)[0].passage,'wait');
  assert.equal(settle(q,t.observe(q),z)[0].passage,'returned');
});

test('a substitution keeps the function occupied when the first provider leaves',()=>{
  const a=first(),b=middle(),d=watch().observe(a);
  assert.equal(d[0].plan.supply,'covered');
  assert.equal(settle(a,d,b)[0].replacements[0].verified,true);
  assert.equal(continuity(a,a.windows[0],{fixed:true}).supply,'gap');
  assert.equal(continuity(a,a.windows[0],{withoutCarrier:true}).supply,'unknown');
  b.now.boxes=[[]];
  assert.equal(settle(a,d,b)[0].replacements[0].verified,false);
  a.path[0].boxes=[[]];
  assert.equal(continuity(a,a.windows[0]).supply,'gap');
});

test('a mask or a link with unknown polarity cannot justify a carrier',()=>{
  const a=first(),w=a.windows[0];
  w.tests[0].kind='inverse';
  assert.equal(continuity(a,w).supply,'unknown');
  w.tests[0].kind='occupant';
  w.tests[0].site=-1;
  assert.equal(continuity(a,w).supply,'unknown');
  w.until=0;
  assert.equal(continuity(a,w).route,'conflict');
  w.until=3;
  assert.equal(continuity(a,w).route,'unknown');
});
