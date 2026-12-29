import test from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {cavities,inventory,sources,propose,observe} from '../../src/gsa/factors/topology.mjs';
import {nesting,translateContours,boundaryCandidates,boundaryQuestion,ruleOut,impliedFrame} from '../../src/gsa/factors/enclosure-inference.mjs';
import {scopeMasks,confirmScope,observeDuration,applySetting,retime,crossingPlan,reconsiderRoute} from '../../src/gsa/factors/crossing-plan.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';

const grid=(h,w)=>Array.from({length:h},()=>Array(w).fill(0));
function block(g,x,y,w,h,k){for(let i=y;i<y+h;i++)g[i].fill(k,x,x+w)}
function shapes(scale,labels=[3,4],vary=false){
  const g=grid(22,44);
  block(g,1,1,40,20,2);
  for(const i of [0,1]){
    const x=4+18*i,width=vary?10:12;
    block(g,x,4,width,13,labels[i]);
    block(g,x+1,5,width-2,11,7);
    if(i)block(g,x+3,7,3,6,1);
    if(vary)block(g,x+1,4,3,1,labels[i]);
  }
  const raster=g.flatMap(row=>Array.from({length:scale},()=>row.flatMap(v=>Array(scale).fill(v))));
  const s=scan(raster),frame=s.label([scale,scale]),view=inventory(s,frame);
  const examples=view.roots.map(subject=>({subject,label:subject.color}));
  return {view,examples,s};
}
test('W069 M · nesting retains the partition of an interior after rescaling and deforming the exterior',()=>{
  const a=shapes(1),b=shapes(2,[8,9],true);
  const signature=({view,examples})=>examples.map(x=>nesting(view,x.subject));
  assert.deepEqual(signature(a),signature(b));
  assert.equal(new Set(signature(a)).size,2);
  for(const e of a.examples)assert.equal(cavities(a.s,e.subject).length,1);
});
test('W069 P · relearn a local class coding, reject identical structural keys with rival labels',()=>{
  const a=shapes(1),b=shapes(2,[8,9],true);
  const match=()=>translateContours(a.view,a.examples,b.view,[...b.examples].reverse());
  assert.deepEqual(match().claim.labels,[4,3]);
  [a.examples[0].label,a.examples[1].label]=[2,7];
  assert.deepEqual(match().claim.labels,[7,2]);
  a.examples.push({...a.examples[1],label:9});
  assert(!match());
});

const path=n=>Array.from({length:n},(_,variable)=>({variable,value:5,mask:[variable]}));
function cycle(info,prefix,limit){
  const start={active:0,values:Array(limit).fill(2)},use={active:5,values:start.values};
  observeDuration(info,start,{select:5},use,prefix);
  let q=use;
  for(const step of path(limit)){
    const next=applySetting(q,{limit,fallback:0},step);
    observeDuration(info,q,step,next,prefix+step.variable);
    q=next;
  }
}
test('W070 M · lease starts at an actual selection and two complete observations can disagree later',()=>{
  const info={};
  cycle(info,'a',2);cycle(info,'b',2);
  assert.deepEqual(info.period,{limit:2,fallback:0,seen:2});
  assert.equal(info.longest,1);
  cycle(info,'c',3);
  assert(info.contradicted);
  const noSelection={};
  observeDuration(noSelection,{active:5,values:[0]},path(1)[0],{active:0,values:[5]},'e');
  assert(!noSelection.period);
});
test('W070 P · reselect only after expiry and budget for all intervening selections',()=>{
  const q={active:5,values:[2,2,2,2,2]},period={limit:2,fallback:0},ops=path(5);
  const open=retime(q,ops);
  assert.equal(open.actions.length,5);
  const rearmed=retime(q,ops,period);
  assert.deepEqual(rearmed.actions.map(t=>t.select??t.variable),[0,1,5,2,3,5,4]);
  assert.deepEqual(rearmed.final.values,[5,5,5,5,5]);
  const spec={needs:Array(5).fill(5),neighbors:Array.from({length:5},()=>[]),alphabet:[0,5]};
  const log={period:{...period,seen:2}},prior={path:ops,form:'direct'};
  assert(!reconsiderRoute(spec,q,log,prior,{horizon:6}));
  assert.equal(reconsiderRoute(spec,q,log,prior,{horizon:7}).path.length,7);
  assert.equal(reconsiderRoute(spec,q,{...log,contradicted:true},prior),prior);
  assert.equal(retime(q,[ops[0],{select:8},...ops.slice(1)],period).actions.length,7);
});
const between={needs:[2,7,2,8,2],neighbors:[[1],[0,2],[1,3],[2,4],[3]],alphabet:[1,2,7,8]};
const mixed={active:2,values:[1,7,1,8,1]};
test('W071 M · distinguish an intermediate carrier from a changed receiver and from a cut',()=>{
  const a=scopeMasks(between,mixed,0);
  assert.deepEqual(a.pass,[0,2,4]);
  assert.deepEqual(a.filtered,[0]);
  assert.deepEqual(scopeMasks(between,mixed,0,[3]).pass,[0,2]);
  const x={...between,needs:[2,null,2,null,2]};
  assert.deepEqual(scopeMasks(x,mixed,0).chain,[0,2,4]);
});
test('W071 P · observe a remote modification, reject opaque scopes and replan from a verified reach',()=>{
  const log={};
  assert(!confirmScope(log,between,mixed,path(1)[0],{values:[2,null,2,8,2]},'unreadable'));
  const verdict=confirmScope(log,between,mixed,{variable:0},{values:[2,7,2,8,2]},'first');
  assert.deepEqual(verdict.kept,['pass']);
  const plan=reconsiderRoute(between,mixed,log,undefined,{horizon:1});
  assert.equal(plan.path.length,1);assert.deepEqual(plan.next.values,between.needs);assert(plan.done);
  assert.equal(plan.form,'pass');
  assert(!confirmScope(log,between,mixed,{variable:0},{values:[2,7,2,8,2]},'first'));
  assert.deepEqual(confirmScope(log,between,mixed,{variable:0},{values:[2,7,2,8,1]},'contradiction').kept,[]);
  assert(!reconsiderRoute(between,mixed,log,undefined));
});

const point=(x,y=5)=>({bbox:[x,y,x,y],p:[x,y],shape:'unit'});
const model=(x,pad)=>({subject:{bbox:[x-pad,5-pad,x+2+pad,5+pad]},parts:[[point(x)],[point(x+2)]]});
const frame={bbox:[0,0,44,14],color:9},clues=[point(27),point(29),point(31)],peers=[model(5,1),model(15,2)];
test('W072 M · preserve rival margins of a hidden region despite agreement on every visible cue',()=>{
  const result=impliedFrame(frame,peers.concat(clues.map(subject=>({subject,parts:[]}))),0,{groups:new Map([[9,true]])});
  assert.deepEqual(result.choices.map(t=>t.bbox),[[26,4,32,6],[25,3,33,7]]);
  assert.equal(result.question.gain,1);
  assert.deepEqual(boundaryCandidates(frame,[point(27),point(32)],peers),[]);
  assert.deepEqual(boundaryCandidates(frame,[point(1),point(3)],peers),[]);
});
test('W072 P · query a reachable disagreement, withhold judgment on a masked boundary',()=>{
  const pool=boundaryCandidates(frame,clues,peers);
  assert(!boundaryQuestion(pool,[[27,5],[31,5],[3,3]]));
  const test=boundaryQuestion(pool,[[27,5],[25,5],[44,5]]);
  assert.deepEqual(test.point,[25,5]);assert.deepEqual(test.predictions,[false,true]);
  assert.equal(ruleOut(pool,test,null),pool);
  assert.deepEqual(ruleOut(pool,test,false),pool.slice(0,1));
  assert.deepEqual(ruleOut(pool,test,true),pool.slice(1));
});
const star=n=>({needs:[5,...Array(n).fill(6)],alphabet:[3,5,6],
  neighbors:[Array.from({length:n},(_,i)=>i+1),...Array.from({length:n},()=>[0])]});
const origin=n=>({active:3,values:[5,...Array(n).fill(3)]});
test('W073 M · borrow a junction and repair it, without overwriting the stored origin',()=>{
  const spec=star(5),state=origin(5),r=crossingPlan(spec,state,'filtered');
  assert.equal(r.borrowed.length,1);
  assert.deepEqual(r.path.map(t=>t.select??t.variable),[0,6,1,5,0]);
  assert.deepEqual(r.final.values,spec.needs);assert.deepEqual(state,origin(5));
  const noJoin=crossingPlan(spec,state,'filtered',{temporary:false});
  assert.equal(noJoin.path.length,6);
});
test('W073 P · price restoration before accepting a shortcut, distinguish time limit from search budget',()=>{
  const spec=star(5),state=origin(5);
  const direct=crossingPlan(spec,state,'filtered',{temporary:false});
  const baseline={form:'filtered',path:direct.path};
  const result=reconsiderRoute(spec,state,{laws:['filtered']},baseline,{horizon:5});
  assert.equal(result.path.length,5);assert.equal(result.forecast.repairs,1);
  assert.equal(result.forecast.previous,6);
  const blocked=crossingPlan(spec,state,'filtered',{horizon:4});
  assert(!blocked.cut&&!blocked.path);
  assert(crossingPlan(spec,state,'filtered',{limit:1}).cut);
  assert.equal(crossingPlan(star(2),origin(2),'filtered').path.length,3);
  assert(!configuration('factoredenclosureswithoutenclosures').enclosureLaws);
  assert(configuration('factoredenclosures').enclosureLaws);
});

function nestedPanels(){
  const r=grid(45,58);
  const fill=(y,reference)=>{
    block(r,1,y,39,18,reference?2:4);
    for(const i of [0,1]){
      const x=4+18*i;
      block(r,x,y+2,12,13,reference?10+i:5);
      block(r,x+1,y+3,10,11,7);
      block(r,x+3,y+5,5,6,1);
      if((reference?i:1-i))block(r,x+4,y+6,2,3,6);
    }
  };
  fill(2,true);fill(23,false);
  for(const [i,hue]of [10,11,14].entries()){
    block(r,46,3+12*i,6,7,i===2?7:5);
    block(r,47,4+12*i,4,5,hue);
  }
  return r;
}
test('nested panels enable a previously missing concrete gesture, following pixels decide its validity',()=>{
  const raster=nestedPanels(),s=scan(raster),plans=[],live={tried:new Map()};
  const options={correspond:true,enclosureLaws:true};
  assert.equal(sources(s).length,0);
  assert.deepEqual(sources(s,options)[0].model.claim.labels,[11,10]);
  propose(s,[6],options,live,plans);
  assert.equal(plans.length,1);
  const [first]=plans;
  assert.equal(first.assignment.proof.path[0].select,11);
  assert.equal(s.label(first.command.p).color,11);
  for(const [i,hue]of [10,11,14].entries()){
    block(raster,46,3+12*i,6,7,i===1?7:5);
    block(raster,47,4+12*i,4,5,hue);
  }
  const next=scan(raster),audit=observe(live,{plan:first},next,false,'selected');
  assert.equal(audit.now.active,11);
  const follow=[];propose(next,[6],options,live,follow);
  assert.equal(follow.length,1);
  const step=follow[0].assignment.proof.path[0];
  assert.equal(step.value,11);assert.equal(step.variable,1);
  const [x,y]=follow[0].command.p;
  for(const [u,v]of next.label([x,y]).mask)raster[25+v][4+u]=11;
  const effect=observe(live,{plan:follow[0]},scan(raster),false,'used');
  assert.deepEqual(effect.scope.changed,[1]);
  assert.equal(effect.duration.survived,1);
});
