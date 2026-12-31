import assert from 'node:assert/strict';
import test from 'node:test';
import {compileAtlas} from '../../../src/gsa/knowledge/atlas/catalogue.mjs';
import {account} from '../../../src/gsa/knowledge/atlas/consult.mjs';
import {directAccount} from '../../../src/gsa/knowledge/atlas/direct.mjs';
import {composeObligations} from '../../../src/gsa/knowledge/atlas/causal-order.mjs';
import {opposing,requirements} from '../../../src/gsa/knowledge/atlas/access-relations.mjs';
import {terms,phased,ordering} from '../../../src/gsa/knowledge/atlas/turnstile.mjs';
import {initialEffort} from '../../../src/gsa/knowledge/atlas/projects.mjs';
import {projection} from '../../../src/gsa/factors/role-dynamics.mjs';
import {wins,closed} from '../../../src/gsa/factors/processes.mjs';

const atlas=compileAtlas(),query=(withdraw=[])=>account(atlas,{limit:32,withdraw});
const direct=()=>directAccount({limit:32});

// Two disjoint corridors, one pushable resource and no exchange law.
// The starting holder can never reach the other actor's corridor.
function corridors(turns=0,inverse=false,extension=0){
  const n=7+extension,w=turns%2?3:n,h=turns%2?n:3,count=w*h;
  function locate(x,y){
    const [a,b]=[[x,y],[2-y,x],[n-x-1,2-y],[y,n-x-1]][turns];
    return a+w*b;
  }
  const dir=[4,2,3,1][turns];
  const cells=Array.from({length:count},(_,i)=>({p:[i%w,Math.floor(i/w)]}));
  const step=[[0,0],[0,-1],[0,1],[-1,0],[1,0]].map(([dx,dy])=>
    cells.map(({p:[x,y]})=>x+dx<0||x+dx>=w||y+dy<0||y+dy>=h?-1:x+dx+w*(y+dy)));
  const gates=[{i:locate(3,0),dir,reversed:inverse},{i:locate(4,0),dir,reversed:!inverse}];
  const wall=Array(count).fill(false),barrier=Array(count);
  for(let i=0;i<n;i++)wall[locate(i,1)]=true;
  const owner={op:'all',plates:[locate(3,2)],participants:['crates'],linked:gates};
  for(const t of gates){t.condition=owner;barrier[t.i]=t}
  const sites=[locate(n-1,0),locate(4,2)];
  const g={cells,count,w,h,wall,water:[],gates,barrier,sites,step,conditions:[owner]};
  const state={turn:0,agents:[locate(1,0),locate(0,2)],crates:[locate(2,2)],mirrors:[],threats:[],bridges:[]};
  const live=[[{}],[{translation:true,from:[1,0],to:[2,0]}]];
  const m={g,state,live,candidates:live};
  return {m,goals:{role:'agents',missing:sites},locate};
}

test('Contact and release can exchange roles, with a distant destination and no pinning or substitution',()=>{
  for(let i=0;i<4;i++)for(const inverse of [false,true])for(const extension of [0,3,7]){
    const {m,goals}=corridors(i,inverse,extension);
    const account=query(),p=terms(m,goals,[],account,{});
    assert(p?.outline);
    assert.deepEqual(p.restoreFor,[]);
    assert.equal(p.gate.enterLoaded,!inverse);
    const seq=p.outline.schedule.map(v=>v.name);
    assert.equal(seq.includes('press'),!inverse);
    assert(!seq.includes('separate')&&!seq.includes('escape'));
    const equivalent=terms(m,goals,[],direct(),{});
    assert.deepEqual(p,equivalent);
    const budget=initialEffort();
    const chosen=phased(m,[1,2,3,4,6],40,budget,p,{});
    assert(chosen);
    assert.equal(60000-budget.search,chosen.phases.work.expanded);
    assert.equal(300000-budget.edges,chosen.phases.work.edges);
    let s=m.state,transfer=false;
    for(const action of chosen.path){
      const next=projection(m.g,s,action,p.laws[s.turn]);
      assert(!next.risk);
      if(s.agents[p.first]===p.gate.first&&next.state.agents[p.first]===p.gate.second){
        transfer=true;
        assert(!closed(s,m.g.gates[0])&&closed(next.state,m.g.gates[0]));
      }
      s=next.state;
    }
    assert(transfer&&wins(m.g,s));
    assert.equal(phased(m,[1,2,3,4,6],1,initialEffort(),p,{}),undefined);
  }
});

test('Same polarity, a disconnected target, a non-controlling cargo or missing topology prevent the inference',()=>{
  const {m,goals}=corridors();
  assert.equal(opposing(m.g).length,1);
  assert.equal(requirements(m,goals.missing,query(['world.terrain.flood'])),undefined);
  const r=corridors();
  r.m.g.gates[1].reversed=false;
  assert.equal(opposing(r.m.g).length,0);
  const q=corridors(2,false,3);
  q.m.g.wall[q.locate(6,0)]=true;
  assert.equal(requirements(q.m,q.goals.missing,query()),undefined);
  m.g.conditions[0].participants=['agents'];
  assert.equal(requirements(m,goals.missing,query()),undefined);
});

test('A later independent entrance makes restoration relevant and a different holder can release a pinned role',()=>{
  const relation={gate:{enterLoaded:true},restoreFor:[1],traps:[{}]};
  const roles={adhesive:true,helper:2,borrowed:true};
  const sequence=r=>r.schedule.map(t=>t.name);
  const scheduled=ordering(query(),relation,roles);
  const path=sequence(scheduled);
  assert(path.indexOf('escape')<path.indexOf('press'));
  assert(path.includes('separate'));
  assert.equal(path.filter(s=>s==='press').length,2);
  assert(scheduled.schedule.find(t=>t.name==='transfer').restore.includes('loaded'));
  const absent=ordering(query(['mobilization.continuity.obligations']),relation,roles);
  assert.equal(absent.reviewed,false);
  assert.deepEqual(sequence(absent),path);
  const free=ordering(query(),{...relation,restoreFor:[]},{...roles,adhesive:false});
  assert.equal(sequence(free).filter(s=>s==='press').length,1);
  assert(!sequence(free).includes('separate'));
});

test('Operator order follows the symbolic effects and includes a temporary removal only when required',()=>{
  const A={name:'gain',needs:['resource'],gives:['made'],takes:['resource']};
  const B={name:'renew',needs:['made'],gives:['resource'],takes:[]};
  const C={name:'complete',needs:['resource','made'],gives:['done'],takes:[]};
  for(const ops of [[C,B,A],[A,B,C],[B,A,C],[B,C,A]]){
    const value=composeObligations(query(),['resource'],ops,['done']);
    assert.deepEqual(value.schedule.map(t=>t.name),['gain','renew','complete']);
    assert.deepEqual(composeObligations(direct(),['resource'],ops,['done']),value);
  }
  assert.equal(composeObligations(query(),['resource'],[A,C],['done']),undefined);
});
