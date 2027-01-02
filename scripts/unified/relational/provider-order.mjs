// Closed development worlds. Neither examples nor conclusions are sent
// to the native engine. Construct two independent claims on material,
// with the same geometry under opposite assignments of actor identity.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {save,digest,read} from '../harness.mjs';
import {session} from '../../../src/gsa/knowledge/common/service-session.mjs';
import {generation} from '../../../src/gsa/knowledge/common/generation.mjs';
import {indexServices} from '../../../src/gsa/knowledge/common/service-properties.mjs';
import {assemble} from '../../../src/gsa/knowledge/common/obligation-profiles.mjs';
import {profiles} from '../../../src/gsa/knowledge/common/reserve-services.mjs';
import {compose} from '../../../src/gsa/knowledge/common/release-planning.mjs';
import {advance,geometry,key} from '../../../src/gsa/knowledge/common/surface-facts.mjs';
import {meter} from '../../../src/gsa/knowledge/common/surface-search.mjs';

export const asset='docs/unified/evidence/U914a-consultations.json.gz';
export function scene({size=6,reverse=false,start=0,spare=false,left=false,detach=false}={}){
  const col=i=>left?size-1-i:i;
  const rows=[1,size-2];
  const sites=c=>rows.map(r=>r*size+col(c));
  const actors=sites(1);
  const crates=sites(2);
  const inputs=sites(3);
  const goals=sites(4);
  if(reverse)actors.reverse();
  if(spare)crates.push(col(5));
  const state={turn:start,agents:actors,crates,mirrors:[],bridges:[],threats:[]};
  const pool={w:size,water:[],walls:[],reflectors:[],disproved:[],
    gates:[{i:goals[0],reversed:false}],conditions:[
      {gates:detach?[]:[goals[0]],plates:inputs,op:'all'}]};
  const laws=actors.map(()=>[{from:[1,0],to:[2,0],axial:true,translation:true}]);
  const marks=goals.map(site=>({site}));
  const x={state,pool,places:Array(size*size),marks,laws};
  return {x,g:geometry(x),posts:inputs,need:{task:{law:{}},sites:goals}};
}

export function project(scene,options={},changes={}){
  const {g,x,need,posts}=scene;
  return session().call(cost=>{
    cost.open=()=>cost.assess(1);
    const ledger=meter(cost);
    const {bits=0,remaining=24,menu=[1,2,3,4,6]}=changes;
    assert(cost.assess(bits));
    const route=compose(options)(g,x,need,{remaining,menu,cost},ledger);
    if(route){
      assert(route.length<=remaining);
      let s=x.state;
      for(const leg of route){
        s=advance(g,s,leg.op,x.laws.map(t=>t[0]));
        assert(s);
        assert.equal(key(s),leg.after);
      }
      assert(need.sites.every(i=>s.agents.includes(i)));
      assert(posts.every(i=>s.crates.includes(i)));
    }
    return {route:route?.map(t=>t.op)??null,stats:ledger.stats,branches:32-cost.available};
  });
}

function solve(pool,need,context,policy){
  return session().call(cost=>{
    const {index}=indexServices(pool,cost);
    const g=generation(cost,'compatible-producer');
    const t=assemble(index,need,context,cost,g,policy);
    return {selected:t.selected,branches:32-cost.available,edges:300000-cost.budget.edges,
      avoided:t.queries.reduce((n,q)=>n+(q.disqualified?.length??0),0),
      pending:t.queries.reduce((n,q)=>n+(q.unopened??0),0)};
  });
}
export function examine(){
  const pool=profiles(),request=pool[0].effect;
  const facts=[...new Set(pool.flatMap(p=>p.assumptions))].filter(k=>k!=='joint-alternative');
  const counts={requests:0,retained:0,postponed:0,rejected:0,branches:[0,0],edges:[0,0]};
  const out=[];
  const states=['unknown','established','contradicted'];
  for(let n=0;n<states.length**facts.length;n++){
    const context={'joint-alternative':'established'};
    let z=n;
    for(const fact of facts){context[fact]=states[z%states.length];z=Math.floor(z/states.length)}
    if(context.stranded==='established'&&context['already-connected']==='established')continue;
    const open=solve(pool,request,context,{});
    const delayed=solve(pool,request,context,{deferred:true});
    const reversed=solve(pool.slice().reverse(),request,context,{deferred:true});
    assert.deepEqual(open.selected,delayed.selected);
    assert.deepEqual(open.selected,reversed.selected);
    counts.requests++;
    counts.retained+=Number(open.selected.includes('retain'));
    counts.postponed+=delayed.pending;
    counts.rejected+=delayed.avoided;
    for(const [i,t]of [open,delayed].entries()){
      counts.branches[i]+=t.branches;
      counts.edges[i]+=t.edges;
    }
    out.push([n,open.selected,delayed.pending,delayed.avoided]);
  }
  const worlds=[];
  for(const size of [6,7,9])for(const start of [0,1])for(const reverse of [true,false])
    for(const left of [true,false]){
      const options={size,start,reverse,left};
      const system=scene(options);
      const ordinary=project(system);
      assert(ordinary.route);
      assert(ordinary.stats.cooperation.proof.selected.includes('nearby'));
      const lazy=project(system,{inquiry:{deferred:true}});
      assert.deepEqual(lazy.route,ordinary.route);
      const direct=project(system,{directTeams:true});
      assert.deepEqual(lazy.route,direct.route);
      const enough=project(system,{inquiry:{deferred:true}},{bits:22});
      const late=project(system,{},{bits:22});
      assert(!late.route);assert.deepEqual(enough.route,ordinary.route);
      const richer=project(scene({...options,spare:true}));
      assert.deepEqual(richer.stats.cooperation.proof.selected,['retain']);
      assert(!richer.route);
      worlds.push({options,route:ordinary.route,withdrawal:!!late.route,retained:!!enough.route,
        opened:[ordinary.branches,lazy.branches,direct.branches]});
    }
  return {counts,hash:digest(out),worlds};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const x=examine();
  if(process.argv[2]==='--write'){assert(!existsSync(asset));save(asset,x)}
  assert.deepEqual(read(asset),x);
  console.log(x.hash,x.counts,x.worlds.length,x.worlds[0].opened);
}
