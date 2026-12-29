import test from 'node:test';
import assert from 'node:assert/strict';
import {unit} from '../../src/gsa/factors/scene.mjs';
import {put} from '../../src/gsa/factors/joints.mjs';
import {distinguishEffort,inspectVacancies} from '../../src/gsa/factors/joining.mjs';
import {directedEffort,initialTeam,transmit,relayWitnesses,moveGroup,pair} from '../../src/gsa/factors/formation.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';

function team(n=2){
  const w=3+n*2,size=w*5,positions=Array.from({length:size},(_,j)=>j);
  const steps=unit.map(([dx,dy])=>positions.map(p=>{
    const x=p%w+dx,y=Math.floor(p/w)+dy;
    return x<0||x>=w||y<0||y>=5?-1:y*w+x;
  }));
  const a=Array.from({length:n+1},(_,j)=>w*2+j*2+1),b=a.slice(0,-1).map(i=>i+1);
  const s={a,b,hands:a.map(()=>0),grip:b.map(()=>put(put(0,3,1),4,1)),turn:0};
  const g={steps,n:size,need:b.map(()=>2),wall:new Uint8Array(size),locks:new Map(),
    techniques:[{from:[0,-1]},{from:[0,1]}],hues:b.map((_,j)=>j+1),sockets:[],floor:0};
  return {g,s,w};
}
test('W067 M · propagate through the network at departure, independent of chain length and enumeration',()=>{
  for(const n of [2,3,6])for(const d of [1,2]){
    const {g,s,w}=team(n);
    const predicted=initialTeam(g,s,d);
    assert.equal(predicted.actors.length,n+1);
    assert.equal(predicted.loads.length,n);
    const delta=d===1?-w:w;
    const future=transmit(g,s,d,predicted);
    assert.deepEqual(future.a,s.a.map(t=>t+delta));
    assert.deepEqual(future.b,s.b.map(t=>t+delta));
    const reverse={...s,a:[...s.a].reverse(),b:[...s.b].reverse(),turn:n};
    assert.deepEqual(transmit(g,reverse,d).b,[...future.b].reverse());
    assert.deepEqual(moveGroup({...g,distributed:true},s,d),future);
    g.wall[future.b.at(-1)]=1;
    assert(!transmit(g,s,d));
  }
});
test('W067 P · disabling an intermediate emission spares its own reception and removes downstream movement',()=>{
  const {g,s}=team(4);
  const r=relayWitnesses(g,s,1);
  assert.deepEqual(r.proof.removals.find(t=>t.k===2),{k:2,lost:[2,3],still:true});
  const left=initialTeam(g,s,1,1);
  assert.deepEqual(left.loads,[0]);assert.deepEqual(left.actors,[0,1]);
  const released={...s,free:[pair(s,1,0)]};
  assert.equal(relayWitnesses(g,released,1),undefined);
  assert(!s.free);
  const right=relayWitnesses(g,{...s,turn:4},2);
  assert.deepEqual(right.proof.removals.find(t=>t.k===2).lost,[1,0]);
});
test('W068 M · count only active, oriented, independent transmitters at fixed centres',()=>{
  const {g,s}=team();
  const full=directedEffort(g,s,0,1);
  assert.equal(full.near.length,2);assert.equal(full.force.length,2);assert(full.enough);
  const horizontal=directedEffort(g,s,0,4);
  assert.deepEqual(horizontal.near,full.near);assert(!horizontal.enough);
  const less=directedEffort(g,{...s,free:[pair(s,1,0)]},0,1);
  assert.deepEqual(less.near,full.near);assert.equal(less.force.length,1);
  assert(!less.enough);
  assert(directedEffort({...g,techniques:[]},s,0,1).undetermined);
});
test('W068 P · vary direction or engagement at fixed occupancy, withhold recognition until a vacancy reveals a support',()=>{
  const {g,s,w}=team();
  const [experiment]=distinguishEffort(g,s,2);
  assert.deepEqual(experiment.pivotal,[0,1]);
  assert.deepEqual(experiment.direction,[3,4]);
  const i=s.b[0];g.sockets=[{i,color:3,conjecture:true}];
  const next={...s,b:[i-w,s.b[1]]},cells=[];
  cells[i]={lines:Array.from({length:5},(_,y)=>Array.from({length:5},(_,x)=>x*y===0||x===4||y===4?3:0))};
  assert.deepEqual(inspectVacancies(g,s,s,cells),[]);
  assert.equal(inspectVacancies(g,s,next,cells)[0].confirmed,true);
  g.sockets[0].color=6;
  assert.equal(inspectVacancies(g,s,next,cells)[0].seen,3);
  assert(!inspectVacancies(g,s,next,cells)[0].confirmed);
  cells[i].lines=cells[i].lines.map(row=>row.map(()=>0));
  assert.equal(inspectVacancies(g,s,next,cells)[0].confirmed,false);
});
test('The mechanical alternatives have a separate withdrawal',()=>{
  assert(configuration('factoredeffortnet').distributedContacts);
  assert(!configuration('factoredeffortnetwithouteffortnet').distributedContacts);
});
import {Formation} from '../../src/gsa/factors/joining.mjs';
test('A public simultaneous displacement can teach the relay, a stationary reading cannot',()=>{
  for(const support of [true,false]){
    const {g,s,w}=team();
    const counts={supported:0,denied:0,uncertain:0,selected:0,chosen:0};
    const study=new Formation([],counts);
    const width=w*5;
    Object.assign(g,{m:{stride:5,phase:[0,0]},actor:7,mark:8,ports:new Map(),start:s,
      op:'constant',effort:study.effort.relation(),relation:study.evidence.relation()});
    Object.assign(study,{g,state:s,measures:new Map(),started:true});
    const render=v=>{
      const rows=Array.from({length:25},()=>Array(width).fill(g.floor));
      for(const [j,id]of [...v.a,...v.b].entries()){
        const x=(id%w)*5,y=Math.floor(id/w)*5;
        const ink=j<v.a.length?g.actor:g.hues[j-v.a.length];
        for(let k=0;k<5;k++)rows[y+k].fill(ink,x,x+5);
        if(j===v.turn)rows[y+2][x+2]=g.mark;
      }
      return {h:rows.length,w:width,rows};
    };
    const end=transmit(g,s,1);
    const report=study.observe(render(s),render(support?end:s),{d:1},false,{future:end,
      proof:{phase:'contrast',transmission:relayWitnesses(g,s,1).proof}});
    assert.equal(report.group,support?'joint':'separate');
    assert.equal(g.distributed,support);
    assert.deepEqual(study.state.a,support?end.a:s.a);
    assert.equal(counts.selected,1);assert.equal(counts.chosen,1);
    assert.equal(counts.supported,Number(support));assert.equal(counts.denied,Number(!support));
  }
});
