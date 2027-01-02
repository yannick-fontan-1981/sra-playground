import {test} from 'node:test';
import assert from 'node:assert/strict';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {generation} from '../../src/gsa/knowledge/common/generation.mjs';
import {bindSigns,glimpse,followRoles,planes,affinity,position} from '../../src/gsa/knowledge/common/recurring-roles.mjs';
import {propagate,reached,sameDistribution,distances,available,distribute} from '../../src/gsa/knowledge/common/distribution-conditions.mjs';
import {construct,anticipate,reflect,reanchor} from '../../src/gsa/knowledge/common/distributed-motion.mjs';
import {derive} from '../../scripts/unified/transmission/multiplicity-teaching.mjs';

function tools(n=18,limits={}){
  const cost=measure({...initialEffort(),...limits});
  return {ctx:{cost,remaining:n,menu:[1,2,3,4]},g:generation(cost,'test')};
}
function grid(w,h,agent,pool,destinations,blocked=[]){
  const positions=Array.from({length:w*h},(_,i)=>i);
  const sites=positions.filter(i=>!blocked.includes(i));
  const next=positions.map(i=>[-1,i-w,i+w,i%w?i-1:-1,(i+1)%w?i+1:-1].map(j=>sites.includes(j)?j:-1));
  const state={agent,pool};
  return {sites,next,dirs:[1,2,3,4],start:state,state,destinations};
}
function solve(x,options={},n=18,limits={}){
  const {ctx,g}=tools(n,limits),trace={};
  const rows=distances(x,g,options);
  if(!rows)return {g};
  const certificate=available(x,rows,ctx,g,options);
  const plan=distribute(x,rows,ctx,g,options,trace);
  return {certificate,plan,trace,spent:ctx.cost.report().spent};
}

test('a nested marking never makes a second bearer and a missing border abstains',()=>{
  const shapes=[['loop','dot'],['bands'],['loop']];
  const layers=['loop','dot'].map(mask=>({mask}));
  assert.deepEqual(bindSigns(shapes,{border:true,layers}),[shapes[0]]);
  assert.deepEqual(bindSigns(shapes,{border:false,layers}),[]);
  assert.equal(bindSigns(shapes,{border:true,layers:[...layers,{mask:'bands'}]}).length,2);
  const {g}=tools();
  const a=affinity('0',2,'0.1.4.5',4,g);
  assert.equal(a.overlap*2,a.mass);
  assert.ok(a.margin>0);
  assert.ok(affinity('0',2,'15',4,g).margin<0);
  const all=[1,6,13].map(x=>({rectangular:true,x,y:3,a:5,b:5}));
  assert.deepEqual(planes({all},g),[{size:5,origin:[1,3],instances:2}]);
});

function reading(agent,objects,marks,absent=[]){
  const ids=[0,1,2,3,4,5];
  const points=ids.map(i=>[5*i+2,2]);
  const rows=Array.from({length:5},()=>Array(30).fill(0));
  for(const i of ids){
    if(absent.includes(i))continue;
    const ink=agent===i?[6,7]:objects.includes(i)?[7,8]:marks.includes(i)?[11,12]:[];
    for(const j of ink)rows[Math.floor(j/5)][i*5+j%5]=2+i;
  }
  const a=points[agent];
  const all=[{x:a[0]-1,y:1,r:a[0],s:1,p:a,area:2,shape:'one'}];
  return {scene:{all,w:30,h:5,rows},points};
}
test('recall requires separate and transmitted motion, a credit and no revocation',()=>{
  const {scene,points}=reading(0,[1],[2]);
  const layer={points,initial:[0,1],aims:[2],pitch:5,matched:1,established:['move-separately']};
  const h=followRoles(),{ctx:{cost},g}=tools();
  assert.equal(glimpse(scene,[-1,-1],5,g),undefined);
  assert.equal(h.learn(scene,layer,cost).candidate,false);
  h.boundary(false);
  assert.equal(h.recall(),undefined);
  layer.established.push('carry-through-contact');
  assert.equal(h.learn(scene,layer,cost).candidate,false);
  layer.matched++;
  assert.equal(h.learn(scene,layer,cost).candidate,true);
  assert.equal(h.recall(),undefined);
  h.boundary(true);
  assert.equal(h.recall(),undefined);
  h.learn(scene,layer,cost);
  h.learn(scene,{...layer,rejected:true},cost);
  h.boundary(false);
  assert.equal(h.recall(),undefined);
  h.learn(scene,layer,cost);
  h.boundary(false);
  assert.deepEqual(Object.keys(h.recall()).sort(),['offset','seed','shapes','size']);
  const x={...grid(6,1,0,[1,4],[2,5]),points,pattern:h.recall()};
  assert.deepEqual(position(reading(1,[2,4],[2,5]).scene,x,g),{agent:1,pool:[2,4]});
  assert.ok(!position(reading(1,[2,4],[2,5],[5]).scene,x,g));
  h.boundary(true);
  assert.equal(h.recall(),undefined);
});

test('moving a single object, keeping all objects fixed and moving the group disagree',()=>{
  const x=grid(6,1,0,[1,4],[2,5]);
  assert.deepEqual(propagate(x,x.state,4),{agent:1,pool:[2,4]});
  assert.deepEqual(propagate(x,x.state,4,'rigid'),{agent:1,pool:[2,5]});
  assert.equal(propagate(x,x.state,4,'static'),undefined);
  assert.equal(propagate(x,{agent:0,pool:[1,2]},4),undefined);
  assert.equal(propagate(x,{agent:4,pool:[1,5]},4),undefined);
  assert.deepEqual(x.state.pool,[1,4]);
  assert.ok(!sameDistribution(x.state,{agent:1,pool:[1,4]}));
  assert.ok(reached(x,{agent:4,pool:[2,5]}));
  assert.equal(solve(grid(6,1,0,[2,5],[2,5])).trace.stop,'already-established');
});

test('the inexpensive necessary test can fail where counting passes or pass without contact access',()=>{
  const shortage=grid(5,3,13,[0,7],[6,8]);
  const r=solve(shortage);
  assert.equal(r.certificate.status,'insufficient');
  assert.equal(r.certificate.optimistic.deficit,1);
  assert.equal(solve(shortage,{localOnlyFit:true}).certificate.status,'compatible');
  assert.equal(solve(shortage,{directCapacity:true}).certificate.status,'insufficient');
  const trapped=grid(6,1,0,[1,3],[2,4]);
  const t=solve(trapped);
  assert.equal(t.certificate.status,'compatible');
  assert.equal(t.trace.stop,'no-joint-completion');
  assert.equal(t.plan,undefined);
  assert.equal(solve(trapped,{},18,{walks:0}).trace.stop,'unavailable');
  assert.deepEqual(solve(trapped,{},18,{edges:1}).g.stats.cuts,['account']);
});

test('the observed position can disprove a whole plan while keeping a competing law',()=>{
  const x=grid(6,1,0,[1,4],[2,4]);
  const {ctx,g}=tools();
  Object.assign(x,{points:reading(0,[1,4],[2,4]).points,pattern:{size:5,shapes:[['6.7'],['7.8'],['11.12']]},
    report:{readings:[0,1]},laws:['contact','rigid','static']});
  const decision=()=>construct(x,{id:0,law:{missing:1}},ctx,()=>true,g,{},{});
  const r=decision();
  assert.equal(r.terminal,true);
  const denied=anticipate(x,null,{d:4},ctx.cost);
  assert.equal(reflect(x,null,null,denied,ctx.cost,{}).stop,'terminal-condition-denied');
  const rival=anticipate(x,null,{d:3},ctx.cost);
  assert.equal(rival.owned,false);
  assert.equal(reflect(x,null,reading(0,[1,4],[2,4]).scene,rival,ctx.cost,{}).status,'measured');
  x.destinations=[3,4];
  x.report.readings=[0,1];
  assert.equal(decision().terminal,false);
  const applied=anticipate(x,null,{d:4},ctx.cost);
  const r2=reflect(x,null,reading(1,[2,5],[3,4]).scene,applied,ctx.cost,{});
  assert.equal(r2.status,'contradicted');
  assert.deepEqual(r2.kept,['rigid']);
  assert.equal(x.plan,undefined);
  assert.equal(decision(),undefined);
  assert.equal(reanchor(x,null,[1,3,4],ctx.cost).stop,'control-changed');
});

// Independent breadth-first traversal over labelled bodies, without
// a role matcher, assignment estimate, reverse graph or canonical pool.
function exhaustive(w,h,agent,pool,limit){
  const open=[[agent,...pool,0]],seen=new Set(),goals=new Map();
  const valid=p=>p>=0&&p<w*h;
  for(const [a,b,c,n] of open){
    const k=[a,b,c].join('/');
    if(seen.has(k))continue;
    seen.add(k);
    const target=[b,c].sort((x,y)=>x-y).join('/');
    if(!goals.has(target))goals.set(target,n);
    if(n>=limit)continue;
    for(const d of [-w,w,-1,1]){
      const cell=a+d;
      const allowed=t=>valid(t)&&(Math.abs(d)===w||Math.floor(t/w)===Math.floor(a/w));
      if(!allowed(cell))continue;
      if((cell===b||cell===c)&&(!allowed(cell+d)||cell+d===b||cell+d===c))continue;
      open.push([cell,cell===b?b+d:b,cell===c?c+d:c,n+1]);
    }
  }
  return goals;
}
test('bounded decisions agree with independent labelled motion on every 3 by 3 opening',()=>{
  const cells=Array.from({length:9},(_,i)=>i);
  const pairs=cells.flatMap(i=>cells.filter(j=>i<j).map(j=>[i,j]));
  let checked=0,wins=0;
  for(const a of cells)for(const p of pairs){
    if(p.includes(a))continue;
    const goals=exhaustive(3,3,a,p,7);
    for(const d of pairs){
      if(d.includes(a)||d.some(t=>p.includes(t)))continue;
      const x=grid(3,3,a,p,d),{certificate,plan,trace}=solve(x,{},7);
      const expected=goals.has(d.join('/'));
      assert.equal(!!plan,expected,JSON.stringify([x.state,d,trace]));
      assert.notEqual(trace.effort?.cut,true);
      if(plan){
        assert.equal(certificate.status,'compatible');
        assert.ok(plan.length<=7&&plan.length>=goals.get(d.join('/')));
        assert.ok(reached(x,plan.at(-1).after));
        wins++;
      }
      checked++;
    }
  }
  assert.equal(checked,3780);
  assert.ok(wins>0&&wins<checked);
});

test('the lesson is declarative and the provenance remains with the examiner',()=>{
  const {result,lessons}=derive();
  assert.equal(result.examples,6);
  assert.equal(result.source,'explicit');
  const instruction=lessons.filter(t=>t.proposition.kind==='multiplicity');
  assert.equal(instruction.length,1);
  assert.doesNotMatch(JSON.stringify(instruction),/SKBN|\bcommand\b|trajectory|levelIndex/i);
});
