import test from 'node:test';
import assert from 'node:assert/strict';
import {basis,localAxes} from '../../src/gsa/factors/basis.mjs';
import {unit,scan} from '../../src/gsa/factors/scene.mjs';
import {sides,put,slot,turnPorts} from '../../src/gsa/factors/joints.mjs';
import {actuator,connect,attachments,calibrate,moveGroup,goal} from '../../src/gsa/factors/formation.mjs';
import {trials} from '../../src/gsa/factors/tension.mjs';
import {contribution,contactSignal} from '../../src/gsa/factors/coupling.mjs';
import {prepare,arrange} from '../../src/gsa/factors/seating.mjs';
import {price,staged} from '../../src/gsa/factors/agenda.mjs';
import {Formation} from '../../src/gsa/factors/joining.mjs';

function sample(w,h,a,b,grip,dest,hands=a.map(()=>0)){
  const n=w*h,ids=Array.from({length:n},(_,i)=>i);
  const cells=ids.map(i=>({p:[i%w,Math.floor(i/w)]}));
  const steps=unit.map(([u,v])=>cells.map(({p:[x,y]})=>
    x+u<0||x+u>=w||y+v<0||y+v>=h?-1:(y+v)*w+x+u));
  return {m:{cells},n,w,h,start:{a,b,hands,grip,turn:0},steps,
    wall:new Uint8Array(n),stations:new Map(),plates:new Map(),locks:new Map(),swaps:[],
    hues:b.map((_,j)=>j+1),sockets:dest.map((i,j)=>({i,color:j+1}))};
}
const lateral={op:'relative',contacts:[-1,1].map(y=>({from:[0,y],to:[1,y],sources:3,events:7}))};

test('a local frame round trips every pixel, point and direction, including non-square views',()=>{
  assert.equal(localAxes([1,1],[],[[2,2]],[[2,1]]),undefined);
  assert.equal(localAxes([0,0],[4],[],[[1,0]]),undefined);
  const scene=scan([[1,2,3,4,5],[6,7,8,9,1],[4,7,3,2,6]]);
  let n=0;
  for(const facing of sides)for(const cross of sides){
    const f=basis({facing,cross},scene.w,scene.h);
    if(!f)continue;
    n++;
    assert.deepEqual(localAxes([0,0],[facing],[],[unit[cross]]),{facing,cross,from:'interface'});
    assert.deepEqual(localAxes([0,0],[],[unit[facing]],[unit[cross]]),{facing,cross,from:'participants'});
    const v=f.view(scene);
    for(let j=0;j<v.h;j++)for(let i=0;i<v.w;i++){
      const c={d:6,p:[i,j]},q=f.command(c);
      assert.equal(v.rows[j][i],scene.rows[q.p[1]][q.p[0]]);
      assert.deepEqual(f.command(q,true),c);
    }
    for(let d of [...sides,5])assert.deepEqual(f.command(f.command({d}),true),{d});
  }
  assert.equal(n,8);
});

test('a plausible test is distinct from a learned direction of translation',()=>{
  const g=sample(6,3,[2,14],[8],[put(put(0,1,1),2,1)],[10]);
  connect(g);calibrate(g);
  const s=g.start;
  assert.equal(attachments(g,s,0).length,2);
  assert.deepEqual(moveGroup(g,s,4).b,s.b);
  assert.deepEqual(trials(g,s,4)[0].future.b,[9]);
  connect(g,[lateral]);g.effort={op:'all'};calibrate(g);
  assert.deepEqual(g.need,[2]);
  const next=moveGroup(g,s,4);
  assert.deepEqual(next.a,[3,15]);assert.deepEqual(next.b,[9]);
  assert(goal(g,moveGroup(g,next,4)));
  const alone={...s,a:[2,17]};
  assert.deepEqual(moveGroup(g,alone,4).b,s.b);
  const snapshots=g.need;
  calibrate(g,new Map([[g.hues[0],{upper:1}]]));
  assert.deepEqual(g.need,[1]);assert.deepEqual(snapshots,[2]);
  assert.deepEqual(moveGroup(g,alone,4).b,[9]);
});

test('competing loads reserve support sites as well as their final positions',()=>{
  const g=sample(7,5,[9,26],[16,25],[put(0,1,1),put(0,4,1)],[20,11]);
  connect(g,[lateral]);calibrate(g);
  const s=g.start,data=prepare(g,s);
  const wrong={...s,b:[16,11],a:[9,12]};
  assert.equal(price(g,data)(wrong),4);
  assert.equal(price(g,data,{finish:true})(wrong),16384);
  const r=staged(g,s,8,{data,budget:1500});
  assert.deepEqual(r.schedule.map(t=>t.i),[20,11]);
  let v=s;
  for(let step of r.path){
    v=moveGroup(g,v,step.command);
    assert.deepEqual(v,step.edge.state);
  }
  assert(goal(g,v));
  assert.equal(staged(g,s,5,{data,budget:1500}).path,undefined);
});

test('rotation is reversible, reflected elbows interchange and an occupied edge excludes another load',()=>{
  const input=put(put(0,2,3),3,9);
  assert.equal(turnPorts(turnPorts(input),false),input);
  assert.equal(slot(turnPorts(input),1),9);
  const bits=rows=>rows.join('').split('').reduce((n,x,k)=>n|Number(x)<<k,0);
  const a=actuator(bits(['110','100','000'])),b=actuator(bits(['011','001','000']));
  assert.notEqual(a.shape,b.shape);assert.notEqual(a.side,b.side);
  const g=sample(6,3,[1],[7,9],[put(0,1,1),put(0,3,2)],[10,11]);
  connect(g,[lateral]);calibrate(g);
  assert.equal(moveGroup(g,g.start,4),undefined);
  const s={...g.start,grip:[g.start.grip[0],0]};
  assert.deepEqual(moveGroup(g,s,4).b,[8,9]);
});

test('a stored plan cannot survive a boundary without an exact public restoration',()=>{
  const x=new Formation([]);
  x.resume={state:{},plan:{path:[{}]}};
  x.boundary();
  assert.equal(x.resume,undefined);assert.equal(x.path,undefined);
  assert.equal(x.propose({},[6],5),undefined);
});

test('clicking a currently engaged agent releases its contact, not the neighboring agent',()=>{
  const g=sample(6,3,[2,14],[8],[put(put(0,1,1),2,1)],[9]);
  connect(g,[lateral]);g.effort={op:'all'};calibrate(g);
  const s=g.start;
  const released=moveGroup(g,s,-1);
  assert(released);
  assert.deepEqual(released.a,s.a);
  assert.deepEqual(released.b,s.b);
  assert.deepEqual(attachments(g,released,0).map(t=>t.k),[1]);
  assert.deepEqual(moveGroup(g,released,-1),s);
  const next=moveGroup(g,released,-2);
  assert.equal(next.turn,1);
  assert.deepEqual(moveGroup(g,next,4).b,s.b);
  assert(goal(g,moveGroup(g,moveGroup(g,s,-2),4)));
  const away=moveGroup(g,released,4);
  assert.deepEqual(away.b,s.b);
  assert.deepEqual(moveGroup(g,away,3),s);
  assert.equal(moveGroup(g,away,-1),undefined);
  assert.equal(moveGroup({...g,paired:true},s,-1),undefined);
});
test('a failed lateral transport with several engaged participants can leave only one moving',()=>{
  const g=sample(6,3,[2,14],[8],[put(put(0,1,1),2,1)],[9]);
  connect(g,[lateral]);g.effort={op:'all'};calibrate(g);
  const s=g.start;
  for(const wall of [9,15]){
    g.wall[wall]=1;
    assert.deepEqual(moveGroup(g,s,4),{...s,a:[3,14]});
    assert.equal(moveGroup({...g,slide:false},s,4),undefined);
    g.wall[wall]=0;
  }
  g.wall[3]=1;
  assert.equal(moveGroup(g,s,4),undefined);
});
test('engagement is included in search identity and can be deliberately interrupted by a plan',()=>{
  const g=sample(5,4,[1,11],[6],[put(put(0,1,1),2,1)],[7]);
  connect(g,[lateral]);g.effort={op:'all'};calibrate(g);
  const s=g.start;
  const hold=t=>t.a[0]===2&&t.b[0]===6&&t.a[1]===11&&t.turn===0;
  const path=arrange(g,s,2,{hold,limit:300,order:()=>0}).path;
  assert.deepEqual(path.map(z=>z.command),[-1,4]);
  assert(!arrange({...g,selectContact:false},s,2,{hold,limit:300,order:()=>0}).path);
  const supporting=contribution(g,s,4,moveGroup(g,s,4));
  assert(supporting.proof.changesOutcome);
  assert.deepEqual(supporting.other.b,s.b);
});
test('a changed gauge outside an interface does not certify a release',()=>{
  const g=sample(6,3,[2,14],[8],[put(put(0,1,1),2,1)],[9]);
  connect(g,[lateral]);
  g.m.stride=5;
  for(const t of g.m.cells)t.source=t.p.map(x=>5*x+2);
  const rows=Array.from({length:15},()=>Array(30).fill(0));
  const changed=structuredClone(rows);
  changed[0][0]=7;
  assert.equal(contactSignal(g,g.start,{rows},{rows:changed}),0);
  changed[4][12]=7;
  assert.equal(contactSignal(g,g.start,{rows},{rows:changed}),1);
});
