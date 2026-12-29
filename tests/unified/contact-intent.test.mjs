import test from 'node:test';
import assert from 'node:assert/strict';
import {scan,key,unit,at} from '../../src/gsa/factors/scene.mjs';
import {ObligationStudy} from '../../src/gsa/factors/obligation-study.mjs';
import {silhouette,sitesOnChart,recordContact,scoreSites,precedent} from '../../src/gsa/factors/contact-intent.mjs';

const dot=(p,k=1)=>p.map(v=>3+v*4*k+k);
function view(pos,{k=1,goal=[4,2],ink=4,other=[2,4],transform=false}={}){
  const rows=Array.from({length:7+6*k*4},()=>Array(7+6*k*4).fill(0));
  function stamp(p,v,form){
    const [x,y]=dot(p,k);
    for(let a=-k;a<2*k;a++)for(let b=-k;b<2*k;b++){
      if(!form||form(Math.floor(a/k),Math.floor(b/k)))rows[y+b][x+a]=v;
    }
  }
  if(String(pos)!==String(goal))
    stamp(goal,ink,transform?(i,j)=>i===1||j===-1:(i,j)=>i===-1||j===-1);
  if(String(pos)!==String(other))stamp(other,ink===4?7:4,(i,j)=>i===0||j===0);
  stamp(pos,1);
  return scan(rows);
}
const path=[[1,2],[2,2],[3,2]];
function observe(steps,flags){
  const track=new ObligationStudy();
  const frames=steps.map(p=>view(p,flags));
  for(let i=1;i<frames.length;i++)track.observe(frames[i-1],frames[i],{d:4},false);
  return {track,s:frames.at(-1)};
}
test('appearance remains recognizable under homogeneous scaling and reflection',()=>{
  const get=(s,ink)=>s.objects.find(t=>t.color===ink);
  const a=get(view([1,1]),4),b=get(view([2,2],{ink:5,transform:true,k:2}),5);
  assert.equal(silhouette(a),silhouette(b));
  assert.notEqual(silhouette(a),silhouette(get(view([1,1]),7)));
});
test('the contact hypothesis is created without seeing a successor after credit',()=>{
  const {s,track}=observe(path);
  const terminal=recordContact(track,s,{d:4});
  assert.equal(terminal.expected,key(dot([4,2])));
  assert.ok(terminal.sample);
  assert.equal(recordContact(track,s,{d:5}),undefined);
  assert.equal(recordContact(track,s,{d:2}).sample,undefined);
  const early=observe(path.slice(0,2));
  assert.equal(recordContact(early.track,early.s,{d:4}),undefined);
});
test('structural evidence can contradict the earlier pigment and coordinate',()=>{
  const {s,track}=observe(path);
  const sample=recordContact(track,s,{d:4}).sample;
  const setup=observe(path,{goal:[4,5],ink:5,other:[4,2],k:2,transform:true});
  const {body,floors}=setup.track;
  const sites=sitesOnChart(setup.s,body,setup.track.steps(),floors);
  const ranked=scoreSites(sites,[sample]);
  const compatible=ranked.get(key(dot([4,5],2))),distractor=ranked.get(key(dot([4,2],2)));
  assert.ok(compatible.roles>distractor.roles);
  assert.ok(compatible.colour<distractor.colour);
  assert.equal(precedent(sites,'not-a-site','arrival'),undefined);
  assert.ok([...scoreSites(sites,[]).values()].every(t=>t.roles===0));
});

import {tiles} from '../../src/gsa/factors/tiling.mjs';
import {emblems} from '../../src/gsa/factors/marks.mjs';
import {chartContact,pattern,gridView,initialChart} from '../../src/gsa/factors/chart-intent.mjs';
function cellView(column,open=false,obscured=false){
  const rows=Array.from({length:20},()=>Array(20).fill(0));
  function set(x,y,value,shape){
    for(let a=0;a<3;a++)for(let b=0;b<3;b++)if(shape(a,b))rows[y*3+b+1][x*3+a+1]=value;
  }
  set(column,2,5,(i,j)=>i===1||j===1);
  if(column!==4||obscured)set(4,2,3,(i,j)=>!open||i!==1||j!==1);
  set(2,4,6,(i,j)=>i===j);
  const s=scan(rows),m=emblems(tiles(s,3,[1,1]));
  const tag=m.at([column,2]).fragments.find(t=>t.tone===5).tag;
  const mark={d:3,tag,phase:[1,1],support:2};
  return {s,mark};
}
test('a tile relation is invariant to rotations, step size and palette permutations',()=>{
  const a=pattern([[2,2],[2,8]]);
  assert.equal(a,pattern([[3,3,0,0],[3,3,0,0],[0,0,0,0],[0,0,0,0]]));
  assert.notEqual(a,pattern([[3,0],[0,3]]));
});
test('a precondition can describe an earlier appearance of the eventual contact',()=>{
  const {s,mark}=cellView(1);
  assert.equal(gridView(s,{...mark,support:1}),undefined);
  const opening=initialChart(s,mark);
  const next=cellView(3,true);
  const z=chartContact(next.s,{d:4},mark,opening);
  assert.ok(z.sample&&z.first);
  assert.equal(z.expected,'4,2');
  assert.notDeepEqual(z.sample.signals,z.first.signals);
  assert.equal(chartContact(next.s,{d:4},mark,{...opening,id:'incompatible'}).first,undefined);
  assert.equal(chartContact(next.s,{d:5},mark,opening),undefined);
});

import {ContactIntent,travel} from '../../src/gsa/factors/contact-destination.mjs';
function show(m,frame,command,next,credit,t){
  return m.observe(frame.s,next?.s,{d:command},credit,t);
}
function lesson(m){
  const initial=cellView(1),late=cellView(3,true);
  const sampler={selected:initial.mark,samplesOfGround:[],vacant:new Set(['0.0.0/0.0.0/0.0.0'])};
  m.share(sampler);
  m.propose(initial.s,[1,2,3,4],10);
  show(m,late,4,null,true);
  return sampler;
}
test('an earlier success can propose a route, and a real arrival without credit refutes this goal',()=>{
  const m=new ContactIntent(),menu=[1,2,3,4];
  const partner=lesson(m);
  assert.equal(m.parts.length,1);assert.equal(m.overview.length,1);
  m.share(partner);
  const earlier=cellView(1),next=cellView(2),then=cellView(3,true);
  const first=m.propose(earlier.s,menu,5);
  assert.equal(first.command.d,4);
  assert.equal(first.suffix,3);
  assert.equal(m.effect(next.s,first),true);
  show(m,earlier,4,next,false,first);
  const second=m.propose(next.s,menu,4);
  assert.equal(second.suffix,2);
  show(m,next,4,then,false,second);
  const last=m.propose(then.s,menu,3);
  assert.equal(last.terminal,true);
  assert.equal(m.effect(cellView(4,true,true).s,last),undefined);
  const arrived=cellView(4,true);
  const check=show(m,then,4,arrived,false,last);
  assert.equal(check.ok,false);
  assert.equal(m.counts.rejected,1);
  assert.equal(m.counts.credited,0);
  m.share(partner);
  const back=m.propose(then.s,menu,3);
  assert.notEqual(back?.goal,last.goal);
});
test('observed ground, menu, budget and refused directions constrain the route separately',()=>{
  const m=new ContactIntent(),a=cellView(1);
  const v=gridView(a.s,a.mark);
  const partner=lesson(m),menu=[1,2,3,4],f=partner.vacant,z=new Set();
  const path=(ground,blocked,keys,left)=>travel(v,ground,blocked,keys,left,'4,2').get('4,2');
  assert.equal(path(f,z,menu,3).length,3);
  assert.equal(path(new Set(),z,menu,9),undefined);
  assert.equal(path(f,z,menu,2),undefined);
  assert.equal(path(f,z,[1,2,3],9),undefined);
  assert.equal(path(f,new Set(['1,2>4']),menu,5).length,5);
});
test('the movement of a whole body gives a second, independent reference',()=>{
  const study=new ContactIntent();
  for(const [a,b]of [[0,1],[1,2]])study.observe(view(path[a]),view(path[b]),{d:4},false);
  study.observe(view(path[2]),undefined,{d:4},true);
  const start=[[1,1],[2,1],[3,1]],options={goal:[5,1],other:[2,4]};
  for(const [a,b]of [[0,1],[1,2]])study.observe(view(start[a],options),view(start[b],options),{d:4},false);
  const u=study.propose(view(start[2],options),[1,2,3,4],3);
  assert.equal(u.proof.basis,'body');
  assert.equal(u.command.d,4);
  assert.equal(u.suffix,2);
  assert.equal(study.propose(view(start[2],options),[1,2,3,4],1),undefined);
});
