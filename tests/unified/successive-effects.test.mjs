import {test} from 'node:test';
import assert from 'node:assert/strict';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {generation} from '../../src/gsa/knowledge/common/generation.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {indexServices,seek} from '../../src/gsa/knowledge/common/service-properties.mjs';
import {consult,profiles} from '../../src/gsa/knowledge/common/successor-services.mjs';
import {conjugate,correspondence,vocabulary,predict,storeTransition} from '../../src/gsa/knowledge/common/transfer-successors.mjs';
import {amend,interested,renaming,priorSurface} from '../../src/gsa/knowledge/common/successive-effects.mjs';
import {background,closeIn} from '../../src/gsa/knowledge/common/inspect-horizon.mjs';
import {revisit} from '../../src/gsa/knowledge/common/successive-references.mjs';
import {passages,distance,route} from '../../src/gsa/knowledge/common/contact-passages.mjs';
import {detectSeries,readSeries} from '../../src/gsa/knowledge/common/discrete-stock.mjs';
import {derive,asset} from '../../scripts/unified/transmission/successor-teaching.mjs';
import {paired,contrast} from '../../scripts/unified/transmission/successors.mjs';
import {read} from '../../scripts/unified/harness.mjs';
function room(values={}){
  const cost=measure({...initialEffort(),...values},{direct:true});
  return {cost,g:generation(cost,'unit')};
}

function reason(facts,options={}){
  const {g,cost}=room();
  const proof=consult(facts,cost,g,options);
  assert(cost.available>=0);
  assert(proof);
  return proof;
}
const need={complete:true,'shared-marker':true,'change-testable':true,
  'earlier-step':true,'measured-map':true,'complete-inverse':true,
  'conversion-allowed':true,'preservable-classes':true,'different-pattern':true};
test('a demand can change partners, decline a transient offer or refuse an unsupported inversion',()=>{
  const chain=reason(need);
  assert.deepEqual(chain.selected,['repeatable','reindex','rename','compose','compare']);
  assert(!Object.hasOwn(chain.request,'producer'));
  assert.equal(chain.queries.flatMap(q=>q.offers).find(t=>t.source==='apparent').state,'incompatible');
  for(const property of ['complete-inverse','complete','measured-map','conversion-allowed','change-testable']){
    for(const state of [false,null])assert.equal(reason({...need,[property]:state}).supported,false);
  }
  assert.deepEqual(reason({...need,'same-pattern':true,'same-values':true,
    'different-pattern':false}).selected,['unaltered','stable','compose','compare']);
  assert.deepEqual(reason({...need,'all-values-bound':true}).selected,['pointwise','compare']);
  assert.equal(reason(need,{inheritedSuccessor:true}).supported,false);
  assert.deepEqual(reason(need,{withholdSuccessor:true}).suppressed,chain.selected);
  assert.deepEqual(reason(need,{reverseSuccessor:true}).selected,chain.selected);
});
test('reverse retrieval names a consumer without reversing a condition',()=>{
  const {cost}=room(),{index}=indexServices(profiles(),cost);
  const query=seek(index,{ability:'repeatable',context:reason(need).context},cost);
  assert.deepEqual(query.supported.map(t=>t.consumer),['reindex']);
  const conditional=seek(index,{ability:'repeatable'},cost);
  assert.equal(conditional.supported.length,0);
  assert.equal(conditional.offers[0].state,'conditional');
  for(const r of profiles()){
    assert(r.horizon&&r.contrast&&r.effect.unit);
    assert(r.inherits.guarantees.every(v=>r.protects.includes(v)));
    assert(r.threatens.every(v=>r.invalidates.includes(v)));
    assert(Object.isFrozen(r));
  }
});
test('plain comparison and property inference agree on the bounded combinations',()=>{
  const fields=Object.keys(need).concat(['same-pattern','same-values','all-values-bound']);
  for(let i=0;i<2**fields.length;i++){
    const f=Object.fromEntries(fields.map((key,j)=>[key,Boolean(i&(1<<j))]));
    if(f['same-pattern']===f['different-pattern'])continue;
    const a=reason(f),b=reason(f,{directSuccessor:true});
    assert.deepEqual(a.selected,b.selected);
  }
});
test('conjugation restores the reading in the original frame',()=>{
  const input=[5,2,2,-1],p=[1,3,0,2];
  assert.notDeepEqual(input,p.map(k=>input[k]));
  assert.deepEqual(conjugate(p,p.map(k=>input[k])),input);
  assert.equal(renaming([5,2,2,-1],[5,9,9,-1]),true);
  assert.equal(renaming([5,2,2,-1],[5,9,6,-1]),false);
  assert.equal(renaming([5,2,2,-1],[2,5,5,-1]),false);
  assert.equal(renaming([5,2,2,-1],[5,9,9,0]),false);
  assert.equal(correspondence([1,1,9],[2,4,9],room().g),undefined);
  assert.equal(correspondence([1,4,9],[2,2,9],room().g),undefined);
  assert.equal(correspondence([1,-1,9],[2,0,9],room().g),undefined);
});
function blank(width=10,height=8,ink=0){
  return Array.from({length:height},()=>Array(width).fill(ink));
}
test('an inverse is learned from repeated observations, then checked after a new contact',()=>{
  const cache=vocabulary(),{cost,g}=room();
  const make=(signature,input)=>{
    const a={signature,role:[],seen:new Map(),visits:0};
    const x={reading:{width:2,height:2},pose:[3,4],report:{readings:input},
      projection:{transition:{kind:'complete'}},interventions:{stations:new Map([['3,4',a]])}};
    cache.attach(x,g,{});
    return {x,a};
  };
  const first=[1,-1,1,6],next=[-1,1,1,6];
  const {x,a}=make('first',first);
  storeTransition(x,a,first,next,g);
  x.interventions.stations.set('5,4',{signature:'independent',maps:[[3,2,1,0]],examined:2,
    visits:2,role:['placement']});
  assert.equal(cache.settle(x,cost).frames,1);
  cache.boundary(false);
  const episode=make('first',[6,3,-1,3]),why={};
  const q=predict(episode.x,episode.a,g,{},cost,why);
  assert.deepEqual(q.values,[6,3,3,-1]);
  assert.equal(q.by,'change-of-frame');
  assert(why.service.selected.includes('reindex'));
  assert.equal(predict(episode.x,episode.a,g,{noInverse:true},cost,{}),undefined);
  episode.x.projection={next:{site:'3,4'},borrowed:q};
  const refutation=amend(episode.x,{index:'3,4'},episode.x.report.readings,[6,3,3,3],g,{});
  assert.equal(refutation.withheld,true);
  assert.equal(predict(episode.x,episode.a,g,{},cost,{}),undefined);
  cache.boundary(true);
  const reset=make('first',[6,3,-1,3]);
  assert.equal(reset.x.interventions.dictionary.length,0);
  assert.equal(reset.x.interventions.frames.size,0);
});
test('a closed cycle should be reconsidered after another operation changes its argument',()=>{
  const a={signature:'m',role:['material'],seen:new Map(),closed:true,visits:3,
    redundant:new Set(['-1/5/5/2'])};
  const x={report:{readings:[-1,5,5,2],requirements:[-1,4,4,2]},
    interventions:{stations:new Map([['3,1',a]])}};
  const {g}=room();
  assert.equal(interested(x,g,{}).candidates.length,0);
  x.report.readings=[-1,5,2,5];x.report.requirements=[-1,4,2,4];
  assert.equal(interested(x,g,{globalClose:true}).candidates.length,0);
  assert.equal(interested(x,g,{}).candidates.length,1);
});
test('a changing background does not restore the identity of a lost positive',()=>{
  const u=blank();
  for(const y of [2,3])for(const z of [2,3])u[y][z]=7;
  u[3][5]=u[3][6]=u[3][7]=3;
  const x={window:{},reading:{box:[2,2,5,3],width:2,height:1,step:2,empty:0},
    report:{readings:[7,-1]}};
  const a=background(x,scan(u),room().g);
  assert.equal(a.affected[0].present,3);
  x.window.negative=a.affected;
  u[2][4]=u[2][5]=u[3][4]=3;
  assert.equal(background(x,scan(u),room().g).affected[0].present,0);
  u[2][2]=5;
  assert.equal(background(x,scan(u),room().g),undefined);
  u[2][2]=7;u[3][6]=0;
  assert.equal(background(x,scan(u),room().g),undefined);
});
test('a hidden interface cannot be invented from a wall spanning the observed footprint',()=>{
  const a=blank();
  a[3][3]=a[3][4]=1;
  const s={index:'3,3',box:[2,2,4,4]};
  const x={bar:{segmented:true},pose:[3,3],sites:new Map([[s.index,s]])};
  const h={focus:{at:[3,3]},from:[3,6],pitch:3,floor:0};
  assert(priorSurface(x,h,scan(a),room().g,{}));
  delete s.distinct;
  a[3][5]=a[3][6]=1;
  assert.equal(priorSurface(x,h,scan(a),room().g,{}),undefined);
});
test('single-site arrival leaves an independent unresolved requirement',()=>{
  const frame=blank();frame[2][5]=7;
  const estimate={box:[5,2,5,2],height:1,width:1,step:1,empty:0,values:[7]};
  const origin={...estimate,box:[2,2,2,2],values:[0]};
  const x={pose:[2,2],location:[2,2],example:origin,reading:{box:[1,5,2,6]},
    report:{readings:[0],requirements:[0]},interventions:{},
    projection:{transition:{kind:'complete'}},
    deferred:new Map([['5,2',{example:estimate,location:[5,2]}]])};
  assert.equal(revisit(x,scan(frame),true,room().g).status,'covered');
  assert.deepEqual(x.report.requirements,[7]);
  frame[2][2]=2;
  assert.equal(revisit(x,scan(frame),true,room().g).status,'changed-after-departure');
});
test('entering a second intervention is never a neutral segment, a return can cost two moves',()=>{
  const sites=new Map();
  for(let i=0;i<5;i++){
    const p=[i,2],neighbors=[];
    if(i)neighbors.push({d:3,to:[i-1,2].join(',')});
    if(i<4)neighbors.push({d:4,to:[i+1,2].join(',')});
    sites.set(p.join(','),{p,neighbors});
  }
  const x={pose:[0,2],sites,blocked:new Set(),spent:new Set()};
  const {g,cost}=room(),m=passages(x,[3,4],new Set(['2,2','4,2']),cost,g);
  assert.equal(distance(m,'0,2','2,2'),2);
  assert.equal(distance(m,'2,2','2,2'),2);
  assert.equal(distance(m,'0,2','4,2'),Infinity);
  assert.equal(route(m,x,'2,2',1,g),undefined);
  assert.equal(route(m,x,'2,2',2,g).length,2);
  assert.equal(cost.budget.walks,7);
  Object.assign(x,{window:{goal:'4,2'},location:[4,2],pitch:1,
    possible:new Set(),interventions:{stations:new Map()}});
  assert.equal(closeIn(x,{menu:[4],remaining:3},g,{},{}),undefined);
  assert.equal(closeIn(x,{menu:[4],remaining:5},g,{},{}).kind,'approach');
  x.interventions.stations.set('1,2',{});
  assert.equal(closeIn(x,{menu:[4],remaining:5},g,{},{}),undefined);
});
test('a gauge can shrink from either end, a hole in the series invalidates a reading',()=>{
  for(const vertical of [true,false])for(const invert of [true,false]){
    function make(live,hole=false){
      const a=blank(14,14);
      for(let i=0;i<live;i++){
        if(hole&&i===1)continue;
        const n=2*(invert?4-i:i)+2;
        a[vertical?n:2][vertical?2:n]=3;
      }
      return scan(a);
    }
    const g=room().g,bar=detectSeries(make(5),make(4),g);
    assert.equal(bar.capacity,5);
    assert.equal(bar.last,4);
    assert.equal(readSeries(make(3),bar,g),3);
    assert.equal(readSeries(make(4,true),bar,g),undefined);
  }
});
test('two supplied clauses contain no trajectory or address',()=>{
  const {lessons,result}=derive(read(asset).sources);
  assert.deepEqual(lessons,paired.active.lessons);
  assert.deepEqual(contrast.neither,contrast.previous);
  assert(Object.keys(contrast).every(k=>/^[a-z]+$/.test(k)));
  assert.equal(lessons.length,49);
  assert.equal(result.cases.filter(q=>q.checked).length,299);
  assert.equal(result.cases.filter(q=>q.relation==='discovery').length,22);
  assert(!/LS19|LS20|\x22location\x22:|\x22episode\x22:|\x22course\x22:|\x22station\x22:/.test(JSON.stringify(lessons)));
});
