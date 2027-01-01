import assert from 'node:assert/strict';
import test from 'node:test';
import {isolated,interference,services} from '../../src/gsa/knowledge/common/access-cuts.mjs';
import {agenda,resolve} from '../../src/gsa/knowledge/common/agenda.mjs';
import {geometry} from '../../src/gsa/knowledge/common/surface-facts.mjs';
import {meter} from '../../src/gsa/knowledge/common/surface-search.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {realize} from '../../src/gsa/knowledge/common/surface-program.mjs';
import {packet} from '../../src/gsa/knowledge/common/relations.mjs';
const base=(w,n,sites=[n-1])=>({
  relation:'mobility',places:Array.from({length:n},(_,i)=>[i%w,Math.floor(i/w)]),
  pool:{w,walls:[],water:[],conditions:[],gates:[],reflectors:[],simultaneous:false,disproved:[]},
  marks:sites.map(site=>({site,role:'agent',layer:null})),
  state:{turn:0,agents:[0],crates:[],mirrors:[],threats:[],bridges:[]},laws:[[{}]]
});

const context=(direct=false,budget={})=>({cost:measure({...initialEffort(),...budget},{direct}),memo:{},
  menu:[1,2,3,4,5,6],remaining:40});


const gate=i=>({i,dir:1,reversed:false,open:false,submerged:false,layered:false});
function barrier(){
  const x=base(5,10);
  x.pool.gates=[gate(3),gate(8)];
  x.pool.conditions=[{gates:[3,8],plates:[2],op:'all'}];
  x.pool.encountered=[];
  x.state.crates=[1];
  x.laws=[[{axial:true,from:[1,0],to:[2,0],translation:true,permute:false}]];
  return x;
}
function imagine(x){
  const {book,requests}=agenda({frame:[[0]],menu:[1,2,3,4],remaining:15},[x]);
  return requests.map(t=>resolve(book,t));
}
test('a pair of alternative crossings can be collectively indispensable',()=>{
  const x=barrier(),g=geometry(x);
  const inspect=(sites,options={})=>services(g,x.state,sites,meter(context().cost),options);
  assert(!isolated(g,x.state,[9],new Set([3])));
  assert(!isolated(g,x.state,[9],new Set([8])));
  assert(isolated(g,x.state,[9],new Set([3,8])));
  assert.deepEqual(inspect([9])[0].sites,[3,8]);
  assert.deepEqual(inspect([7]),[]);
  assert.equal(inspect([2]),undefined);
  g.gates[0].reversed=true;
  assert.deepEqual(inspect([9]),[]);
});
test('component limits agree with explicit assignments under every deletion of a small rectangle',()=>{
  const g=geometry(base(3,6)),positions=Array.from({length:6},(_,i)=>i);
  const pairs=positions.flatMap(i=>positions.filter(j=>j<i).map(j=>[i,j]));
  for(let mask=0;mask<64;mask++){
    const lost=new Set(positions.filter(i=>mask&(1<<i)));
    const reachable=positions.map(i=>{
      const seen=new Set(lost.has(i)?[]:[i]);
      for(const p of seen)for(const row of g.step)if(row[p]>=0&&!lost.has(row[p]))seen.add(row[p]);
      return seen;
    });
    for(const [a,b]of pairs)for(const [c,d]of pairs){
      const match=reachable[a].has(c)&&reachable[b].has(d)||reachable[a].has(d)&&reachable[b].has(c);
      assert.equal(isolated(g,{agents:[a,b]},[c,d],lost),!match);
    }
  }
});
test('fixed threat labels are reusable, the occupants and investigation are revised on each reading',()=>{
  const x=barrier();
  assert.equal(imagine(x).length,1);
  x.state.threats=[2];x.state.crates=[];x.pool.conditions[0].plates=[5];
  const exposed=interference(geometry(x),x.state,[9]);
  assert(exposed([0]));
  assert(!exposed([8]));
  x.pool.interference=true;
  const t=imagine(x);
  assert.equal(t.length,2);
  assert.equal(t[1].law.sample,5);
  assert.equal(t[1].measure.needs,'effect-on-blocking-condition');
  x.pool.encountered=[5];
  assert.equal(imagine(x).length,1);
  x.state.threats=[];
  assert.throws(()=>packet([x]));
});
test('a stable intermediate carrier is proposed only together with a complete suffix',()=>{
  const x=barrier();
  const r=realize(imagine(x),context(),{services:true});
  const a=r.attempts[0].services;
  assert.equal(a.stages.length,1);
  assert.equal(a.stages[0].length,1);
  assert.equal(a.stages[0].after.crates[0],2);
  assert.equal(a.resume.length,4);
  assert.deepEqual(r.offers[0].ending.agents,[9]);
  const short=context();short.remaining=4;
  const t=realize(imagine(x),short,{services:true});
  assert.equal(t.offers.length,0);
  const before=realize(imagine(x),context(),{services:true,observeOnly:true});
  assert(before.attempts[0].services.length>0);
  assert(before.attempts[0].expanded>before.attempts[0].services.stages[0].expanded+
    before.attempts[0].services.resume.expanded);
});