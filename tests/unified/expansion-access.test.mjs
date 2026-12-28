import assert from 'node:assert/strict';
import test from 'node:test';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {fluents,rights,permits,contract,useLimit,transition,assemble,quota} from '../../src/gsa/factors/completion.mjs';
import {possibilities,chart,travel,destinations,passageTests,verifyRoute} from '../../src/gsa/factors/transport.mjs';
import {addressed,attribute,projection,ledger,noteStep,edgesFor,releaseTests,checkAccess} from '../../src/gsa/factors/passage-context.mjs';
import {partition,selective,accessKey,install} from '../../src/gsa/factors/exchange.mjs';
import {Spatial} from '../../src/gsa/factors/spatial.mjs';

const start={at:0,flags:0n,initial:true};
const walk=(laws,steps,s=start)=>projection(s,steps.map(to=>typeof to==='object'?to:{to}),laws);
function network(arcs,laws,at,remaining=20,flags=0n,origin=0){
  const options=arcs.map(([from,to,cost=1])=>({command:to,edge:s=>s.at===from?{to,cost}:undefined}));
  const goals=[{at,worth:()=>1,charge:n=>n}];
  const search=assemble({start:origin,flags,options,laws,goals,remaining});
  const best=search.paths[0],path=best?.path.map(x=>x.command);
  return {path,best,laws,options,initial:{...start,at:origin,flags},goal:best?.goal,remaining};
}
function grid(marked=[0,4],offered=[1,3],n=7){
  const byHue=new Map();
  const cells=Array.from({length:n},(_,i)=>{
    const active=marked.includes(i),base=offered.includes(i)?3:0;
    if(!byHue.has(base))byHue.set(base,[]);
    const group=byHue.get(base),p=[i,0];
    const t={id:i,p,source:p,t:{i},base,inks:[],contrast:base!==0,pattern:active?'shape':null,
      parts:active?[{color:6,size:1,form:'shape'}]:[],belief:{point:.5,shift:.5,source:.5,destination:.5},group};
    group.push(t);
    return t;
  });
  for(const t of cells)t.peers=cells.filter(x=>x.pattern===t.pattern);
  return {cells,base:0,byHue,get:([i,j])=>j===0?cells[i]:undefined};
}
function offered(area){
  const list=addressed(area,t=>t.pattern);
  return list.find(t=>t.x.id===0&&t.shape[1]===1);
}
test('W015 M · a shared offer can have different owners on two sides and overlap on a third',()=>{
  const a=grid([0,2,4],[1,3,5]),h=offered(a);
  assert.deepEqual([...h.owners.values()].map(v=>v.map(t=>t.id)),[[0,2],[2,4],[4]]);
  assert.equal(offered(grid([0,4],[1,6])),undefined);
  const answers=possibilities(travel(),a,ledger());
  assert(answers.some(t=>t.owners?.size===3&&t.x.id===4));
});
test('W015 P · choose a separating command and distinguish one, several, a site, or missing evidence',()=>{
  const a=grid([0,2,4],[1,3,5]),h=offered(a);
  const after=(marked,lit)=>attribute(h,a.cells[1],grid(marked,lit),(t,f)=>t.pattern===f);
  assert.deepEqual(after([1,2,4],[0,3]),{kind:'single',owner:[0,0],arrival:[1,0],changed:1,arrivals:1,support:2,offered:2});
  assert.equal(after([1,3,4],[0,2]).kind,'collective');
  assert.equal(after([0,2,4],[3]).kind,'site');
  assert.equal(after([0,2],[1,3]).kind,'ambiguous');
  const m=travel(),page=chart();page.context=ledger();
  const author=possibilities(m,a,page.context).find(t=>t.owners&&t.x.id===4&&t.shape[1]===1);
  const plans=destinations(m,page,author,1,{});
  const u=i=>Math.max(...plans.filter(p=>p.field.cell.id===i).map(p=>p.utility));
  assert(u(5)>u(3));
});

test('W016 M · accumulated, simultaneous and parity grants can explain the same first event',()=>{
  const run=(mode,path,op='all')=>{
    const laws=new Map();
    quota(fluents(),laws,[1,2],9,{mode,op});
    return permits(walk(laws,path).state.flags,laws.get(9));
  };
  assert(run('event',[1,2]));assert(!run('present',[1,2]));
  assert(run('present',[{to:1,take:[2]}]));
  assert(!run('toggle',[1,2,1]));assert(run('toggle',[1,2,1],'odd'));
  assert(run('event',[1],{allowed:[1]}));assert(!run('event',[1,2],{allowed:[1]}));
});
test('W016 P · compare a single release with the visible count and leave unobserved victory open',()=>{
  const laws=new Map(),{mask,bits}=quota(fluents(),laws,[1,2,3],9,{op:{min:2},mode:'present'});
  assert(releaseTests(laws,mask,9,bits).every(t=>t.open));
  const state=walk(laws,[{to:0,release:[3]}],{at:0,flags:mask}).state;
  assert(releaseTests(laws,state.flags,9,bits).every(t=>!t.open&&t.changes.lost.includes(9)));
  assert.deepEqual(checkAccess(laws,state.flags,9,false,null),{open:true,indicator:false,finished:null,conflict:true});
});
function gates(){
  const a=grid([],[]).cells;
  return {id:'linked',a:1,b:2,form:'line',control:[a[0]],on:[a[1],a[2]],off:[a[3],a[4],a[5]]};
}
test('W017 M · the same control changes a proper subset of each visual family',()=>{
  const g=gates();
  const out=partition(g,x=>{
    if(x.id===5)return;
    const hue=x.id<3?2:1,open=x.id===2||x.id===3;
    return {base:open?0:hue,parts:[{color:open?hue:0,form:'line'}]};
  });
  assert.deepEqual(Object.values(out).map(a=>a.map(t=>t.id)),[[1],[3],[2],[4],[5]]);
  const memory=new Map([[accessKey(g),{unchanged:new Set(['2,0','4,0'])}]]);
  const laws=new Map(),mask=install(fluents(),laws,selective(g,memory));
  const r=rights(laws,0n,mask);
  assert(r.kept.includes(0)&&r.closed.includes(4)&&r.gained.includes(3)&&r.lost.includes(1));
});
test('W017 P · entering the opened region must leave a continuation to the goal',()=>{
  const laws=new Map(),g=gates(),pool=fluents();
  install(pool,laws,g);
  quota(pool,laws,[3],6);
  const route=[[7,0],[0,3],[3,1],[1,6],[3,0],[0,1]];
  assert.equal(network(route.slice(0,-2),laws,6,8,0n,7).path,undefined);
  const plan=network(route,laws,6,8,0n,7);
  assert.deepEqual(plan.path,[0,3,0,1,6]);
  const t=projection(plan.initial,plan.path.map(to=>({to})),laws);
  assert(t.steps[0].changes.lost.includes(1)&&t.steps[2].changes.gained.includes(1));
});

function redirects(){
  const area=grid([],[]),h={area,x:area.cells[0],origin:'mark'},history=ledger(),cell=area.cells[2];
  const observe=(from,to,context='a')=>noteStep(history,{...h,x:area.cells[from]},cell,context,area.cells[to].source);
  const compile=(mode='a',guard=0n)=>{
    const laws=new Map(),relays=new Map(),edges=edgesFor(history,h,mode,laws,relays,guard);
    return {laws,relays,edges,reach:(at,flags=0n)=>transition({at,flags},{to:2},laws).state.at};
  };
  return {h,history,cell,observe,compile};
}
test('W018 M · one entrance has several independently observed outlets, conditioned by the approach',()=>{
  const {observe,compile}=redirects();
  observe(0,3);observe(1,5);observe(0,4,'b');
  const a=compile('a',8n);
  assert.deepEqual([a.reach(0),a.reach(1),a.reach(6),a.reach(0,8n),compile('b').reach(0)],[3,5,2,2,4]);
  assert.equal(a.relays.size,1);
});
test('W018 P · test a shortcut on a credit path and seek an independent replacement',()=>{
  const {observe,compile}=redirects();
  observe(0,3);
  const {laws}=compile();
  quota(fluents(),laws,[3],5);
  const plan=network([[0,2],[0,1],[1,3],[3,5],[0,5]],laws,5,3);
  assert.deepEqual(plan.path,[2,5]);
  const [without,withoutCredit]=passageTests({...plan,classes:[{role:'link',members:[2]},{role:'grant',members:[3]}]});
  assert.equal(without.within,true);
  assert.deepEqual(without.witness,[1,3,5]);
  assert.equal(withoutCredit.status,'required in model');
});
test('W019 M · separate arrival, departure, holding and elapsed time, including an explicit recharge',()=>{
  for(const [when,expected] of [['enter',[1,1,1,1]],['leave',[0,0,1,1]],['hold',[0,1,1,1]],['elapsed',[0,1,1,1]]]){
    const laws=new Map(),r=useLimit(fluents(),laws,1,{when,restore:[4]});
    const path=[1,1,2,3];
    assert.deepEqual(path.map((_,i)=>Number(!!(walk(laws,path.slice(0,i+1)).state.flags&r.exhausted))),expected);
    assert.equal(walk(laws,[1,2]).state.flags&r.exhausted,when==='hold'?0n:r.exhausted);
    assert.equal(walk(laws,[1,2,4]).state.flags,0n);
  }
  const laws=new Map();
  const {mask}=useLimit(fluents(),laws,1,{uses:2,when:'elapsed',restore:[3]});
  assert.equal(walk(laws,[1,2,3]).state.flags&mask,0n);
  const {exhausted}=useLimit(fluents(),new Map(),2,{uses:64});
  assert(exhausted>2n**60n);
});
test('W019 P · reserve a last use for the branch that cannot be replaced',()=>{
  const laws=new Map(),pool=fluents();
  quota(pool,laws,[2],5);
  useLimit(pool,laws,1,{when:'leave'});
  const arcs=[[0,1],[0,3],[3,4],[4,2],[1,2],[2,1],[1,5]];
  assert.equal(network(arcs,laws,5,4).path,undefined);
  assert.deepEqual(network(arcs,laws,5,5).path,[3,4,2,1,5]);
  assert.deepEqual(network(arcs,new Map([[5,laws.get(5)],[2,laws.get(2)]]),5,4).path,[1,2,1,5]);
});
test('W117 M · a single directed move gives two local credits without implying completion',()=>{
  const laws=new Map(),pool=fluents();
  contract(laws,1).effects.push({redirect:3});
  const {mask}=quota(pool,laws,[1,3],4);
  const state=walk(laws,[1]).state;
  assert.equal(state.flags,mask);assert.equal(state.at,3);
  assert.deepEqual(checkAccess(laws,state.flags,4,true,false),{open:true,indicator:true,finished:false,conflict:false});
  assert.equal(walk(laws,[1,4]).state.at,4);
});
test('W117 P · vary credit order, try an early exit and reset only its local dependency',()=>{
  const laws=new Map(),pool=fluents();
  const a=quota(pool,laws,[1,2],4,{name:'a',reset:[7]});
  const b=quota(pool,laws,[2],4,{name:'b'});
  for(const pair of [[1,2],[2,1]]){
    assert(!walk(laws,[pair[0],4]).valid);
    assert(walk(laws,[...pair,4]).valid);
    const r=walk(laws,[...pair,7,4]);
    assert(!r.valid);assert.equal(r.state.flags&a.mask,0n);assert.equal(r.state.flags&b.mask,b.mask);
  }
});
test('W118 M · a symmetric visible pair need not provide a usable inverse',()=>{
  const laws=new Map();
  contract(laws,1).effects.push({redirect:3});
  contract(laws,3).effects.push({redirect:1});
  contract(laws,1).acceptance={require:1n};
  const arcs=[[0,1],[3,4],[4,3],[1,0]];
  assert.deepEqual(network(arcs,laws,3).path,[1]);
  assert(!network(arcs,laws,0,5,0n,3).path);
  assert.deepEqual(network(arcs,laws,0,5,1n,3).path,[4,3,0]);
});
test('W118 P · compare the full cost of two directions including repositioning and resumption',()=>{
  const laws=new Map();
  contract(laws,1).effects.push({redirect:3,origins:[0]});
  contract(laws,3).effects.push({redirect:1,origins:[4]});
  const arcs=[[0,1],[3,5],[5,4,3],[4,3],[1,0]];
  const outward=network(arcs,laws,5),back=network(arcs,laws,0,5,0n,5);
  assert.deepEqual(outward.path,[1,5]);assert.deepEqual(back.path,[4,3,0]);
  assert.equal(outward.best.value-back.best.value,3);assert.equal(network(arcs,laws,0,4,0n,5).path,undefined);
});
test('W119 M · return to a former mode retains earlier evidence through a different local failure',()=>{
  const {observe,compile}=redirects();
  observe(0,6);observe(0,0,'b');
  assert(compile('b').edges.get('0,0>2,0').blocked);
  assert.equal(compile().reach(0),6);
  assert(!compile().edges.get('0,0>2,0').blocked);
  assert.equal(compile('c').edges.size,0);
});
test('W119 P · a retest replaces only the contradicted observation and can revive the original link',()=>{
  const {observe,compile,history}=redirects();
  observe(0,6);observe(0,5,'b');history.links.interrupt();
  assert.equal(observe(0,6).event,'reactivated');
  assert.equal(observe(0,2).event,'revised');
  assert.equal(compile().reach(0),2);assert.equal(compile('b').reach(0),5);
  assert.equal(observe(0,6).current.versions,3);
});
test('W120 M · returning through a familiar node is useful at exactly the same credit',()=>{
  const laws=new Map(),pool=fluents();
  const permit=pool.bit('enabled');
  contract(laws,2).effects.push({set:permit});
  contract(laws,3).require|=permit;
  const {mask}=quota(pool,laws,[1],3);
  const arcs=[[0,1],[1,2],[2,1],[1,3]];
  assert.deepEqual(network(arcs,laws,3).path,[1,2,1,3]);
  const a=walk(laws,[1]).state,b=walk(laws,[1,2,1]).state;
  assert.equal(a.flags&mask,b.flags&mask);assert.equal(a.at,b.at);
  assert(!walk(laws,[3],a).valid);assert(walk(laws,[3],b).valid);
});
test('W120 P · distinguish a verified substitution that misses budget from one preserving access in time',()=>{
  const laws=new Map(),pool=fluents(),grant=quota(pool,laws,[1],5);
  contract(laws,5).require|=pool.bit('right');
  for(const id of [2,4])contract(laws,id).effects.push({set:pool.bit('right')});
  const arcs=[[0,1],[1,2],[2,1],[1,5],[1,3],[3,4],[4,1]];
  for(const remaining of [4,5]){
    const plan=network(arcs,laws,5,remaining);
    const [cut]=passageTests({...plan,classes:[{role:'detour',members:[2]}]});
    assert.deepEqual(cut.witness,[1,3,4,1,5]);assert.equal(cut.within,remaining===5);
    const r=verifyRoute({x:{id:0}},{laws,limits:{flags:0n},batches:[{...grant,target:5}]},plan.best,remaining);
    assert(r.valid);assert.equal(r.checks[0].relocked,1);
  }
});
test('scoped decisions are opt-in, isolated at boundaries and reversible',()=>{
  const base=configuration('factoredmarginals'),on=configuration('factoredaccesslaws');
  assert.equal(base.visitLaws,false);assert(on.visitLaws);
  assert.deepEqual(configuration('factoredaccesslawswithoutaccesslaws'),base);
  const agent=new Spatial(null,null,on);
  const old=agent.page.context;agent.restore();assert.equal(agent.page.context,old);
  agent.boundary();assert.notEqual(agent.page.context,old);
});

import {observeOwnership,proposedOwner} from '../../src/gsa/factors/passage-context.mjs';
test('the same geometric invitation can trigger a site effect or a real displacement',()=>{
  const a=grid([0,2,4],[1,3,5]),h=offered(a),cell=a.cells[1];
  const track={...ledger(),observedOnly:true},bears=(t,f)=>t.pattern===f;
  const owners=()=>possibilities(travel(),a,track).filter(t=>t.owners);
  assert(!owners().length);
  observeOwnership(track,[h,h],cell,grid([0,2,4],[3]),bears);
  assert(!proposedOwner(track,h));
  observeOwnership(track,[h,h],cell,grid([1,2,4],[0,3]),bears);
  assert(!proposedOwner(track,h));
  observeOwnership(track,[h],cell,grid([1,2,4],[0,3]),bears);
  assert(proposedOwner(track,h));
  assert(owners().length>0);
  observeOwnership(track,[h],cell,grid([1,3,4],[0,2]),bears);
  assert(!proposedOwner(track,h));
  assert.deepEqual(configuration('factoredwitnessedwithoutwitnessed'),configuration('factoredsurveys'));
});

import {qualification,recordAccess,permitContext} from '../../src/gsa/factors/passage-context.mjs';
test('imagined alternatives do not lower an uncontradicted forecast, separate shape and witness',()=>{
  const area=grid([0,2,4],[1,3,5]),h={...offered(area),area,owners:undefined},cell=area.cells[1];
  const m={ordinary:0,broader:0,early:0,partial:0,variable:0},q=qualification(m);
  assert(!permitContext(q,h));
  recordAccess(q,h,cell,undefined,{early:true});
  assert(!permitContext(q,h));
  for(let i=0;i<4;i++)recordAccess(q,h,cell,cell.source);
  assert(!permitContext(q,h));
  recordAccess(q,h,area.cells[2],cell.source);
  assert(!permitContext(q,h));
  recordAccess(q,h,cell,area.cells[4].source);
  assert(permitContext(q,h));assert.equal(m.variable,1);
  assert(!permitContext(q,{...h,shape:[3,5]}));
  const other={...h,origin:'another'};
  assert(!permitContext(q,other));
  recordAccess(q,other,cell,h.x.source,{early:true,partial:true});
  assert(!permitContext(q,other));
  recordAccess(q,other,area.cells[2],area.cells[2].source,{partial:true});
  assert(permitContext(q,other));
  assert.equal(m.partial,1);assert.equal(m.early,0);
  assert.deepEqual(configuration('factoredlicensedwithoutlicensed'),configuration('factoredlayerlaws'));
});
test('a level boundary clears active licenses, a restored observation keeps them',()=>{
  const area=grid([0,2,4],[1,3,5]),h={...offered(area),area,owners:undefined},cell=area.cells[1];
  const agent=new Spatial(null,null,configuration('factoredlicensed'));
  const q=()=>agent.page.context.qualification;
  recordAccess(q(),h,cell,cell.source,{early:true});agent.restore();
  assert(permitContext(q(),h));
  agent.boundary();assert(!permitContext(q(),h));assert.equal(agent.permission.early,1);
});
