import test from 'node:test';
import assert from 'node:assert/strict';
import {indexWorld,configure,transition,wins} from '../../src/gsa/factors/processes.mjs';
import {topology,actions,reflected} from '../../src/gsa/factors/travel-space.mjs';
import {consensusProbe} from '../../src/gsa/factors/routes.mjs';
import {landings,seekLanding} from '../../src/gsa/factors/landing.mjs';
import {relayCandidates,bridgePlan} from '../../src/gsa/factors/relay.mjs';
import {spreadBranches} from '../../src/gsa/factors/diverse-search.mjs';
import {uncover} from '../../src/gsa/factors/disclosures.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {Relative} from '../../src/gsa/factors/relational-motion.mjs';

function surface(w,h,positions,sites,{crates=[],mirrors=[],threats=[],plates=[],water=[],gates=[],reflectors=[]}={}){
 const count=w*h,axis=[[0,0],[0,-1],[0,1],[-1,0],[1,0]];
 const cells=Array.from({length:count},(_,i)=>({p:[i%w,Math.floor(i/w)]}));
 const step=axis.map(([a,b])=>cells.map(({p:[x,y]})=>{
   x+=a;y+=b;
   return x<0||y<0||x>=w||y>=h?-1:y*w+x;
 }));
 const base={turn:0,agents:positions,crates,mirrors,threats,bridges:[]};
 const conditions=plates.length?[{plates,hue:8,linked:gates.slice()}]:[];
 const g=indexWorld({w,h,cells,step,count,sites,conditions,gates,reflectors,base,
    tones:positions.map((_,i)=>i+1),signal:9,floor:0,
    water:cells.map((_,i)=>water.includes(i)),wall:cells.map(()=>false)});
 configure(g,base,{op:'all'});
 return g;
}
const all=[1,2,3,4,5,6];
test('a joint probe respects the known quantifier, focus cost, legal menu and remaining budget',()=>{
 const g=surface(7,1,[0,6],[2,3],{plates:[1,5]});
 const run=(budget,menu=all,tried=new Set())=>consensusProbe(g,g.base,[{},{}],budget,menu,new Set(),tried);
 assert.equal(run(2),undefined);
 assert.equal(run(6,[3,4]),undefined);
 const seen=new Set(),q=run(3,all,seen);
 assert.equal(q.path.length,3);
 assert.equal(q.path.filter(t=>t.command<0).length,1);
 assert.deepEqual(q.path.at(-1).edge.state.agents,[1,5]);
 assert(!wins(g,q.path.at(-1).edge.state));
 assert.equal(run(3,all,seen),undefined);
 configure(g,g.base,{op:'some'});
 assert.equal(run(3),undefined);
 assert.deepEqual(actions(g,g.base,[2,4],[{},{}]).map(t=>t.command),[2,4]);
});

const strip=Array.from({length:7},(_,i)=>i*7+3);
const mirror={incline:-1,directions:[4,2]};
test('a reflected landing regressed from a different bank must still be feasible in the forward model',()=>{
 const g=surface(7,7,[44],[26],{water:strip,plates:[0],crates:[0],mirrors:[23],
   reflectors:[mirror],gates:[{i:26,open:true}]});
 const zone=topology(g,true);
 assert.notEqual(zone[44],zone[26]);
 assert([...reflected(g,26,4,2)].some(t=>t.pivot===23&&t.other===44&&t.range===3));
 assert(landings(g,g.base,zone).some(t=>t.origin===44&&t.pivot===23));
 const attempt=menu=>seekLanding(g,g.base,[{}],1,menu,zone);
 assert.equal(attempt([1,2,3,4]),undefined);
 assert.deepEqual(attempt(all).path.map(t=>t.command),[5]);
 assert(wins(g,transition(g,g.base,5,[{}])));
 g.wall[25]=true;
 assert(![...reflected(g,26,4,2)].length);
 assert.equal(attempt(all),undefined);
});
test('a relay requires a reachable pivot, an exchange and material beyond a missing support',()=>{
 const g=surface(7,7,[30],[26],{water:strip,plates:[30],crates:[26],mirrors:[23],
   reflectors:[mirror]});
 const exchange={permute:true};
 const plans=relayCandidates(g,g.base,[exchange]);
 assert(plans.some(t=>t.source===30&&t.pivot===23&&t.hit===24&&t.catchment===26));
 assert.equal(relayCandidates(g,g.base,[{}]).length,0);
 assert(!bridgePlan(g,g.base,[exchange],0,all));
 const trial=bridgePlan(g,g.base,[exchange],2,all);
 assert(wins(g,trial.path.at(-1).edge.state));
 const r=new Relative([]);r.scene=g;r.menu=all;r.confirmed.set(1,exchange);
 const b={left:3,canReset:true};
 assert.equal(r.recovery(b,{}),undefined);
 r.recent=true;
 assert.equal(r.recovery({...b,canReset:false},{}),undefined);
 assert.equal(r.recovery(b,{}).host,'reset');
 const prior=r.resume;
 r.boundary();r.restored(prior);
 assert.equal(r.state,g.base);
 assert.equal(r.path,prior.path);
 r.recent=true;
 assert.equal(r.recovery(b,{}),undefined);
 g.base.crates=[];
 assert.equal(relayCandidates(g,g.base,[exchange]).length,0);
});
test('a newly vacated cell can disclose a cause, but unrelated fragments cannot',()=>{
 const g=surface(5,3,[5],[9],{plates:[3]});
 const before={...g.base,agents:[6]},state={...g.base,agents:[7]};
 const cell={i:6,corner:9,center:0,ends:[8,8,7,8]};
 const tryWith=(t,b)=>uncover(g,{state,unclaimed:[t]},b);
 assert.deepEqual(tryWith(cell,g.base),[]);
 assert.deepEqual(tryWith({...cell,ends:[8,8,7,7]},before),[]);
 assert.deepEqual(tryWith({...cell,i:7},before),[]);
 assert.deepEqual(tryWith(cell,before),[6]);
 assert.equal(g.conditions[0].linked.length,1);
 assert.deepEqual(tryWith(cell,before),[]);
});
test('an intermediate hazard cannot be cleared retroactively by an adjacent collision',()=>{
 const g=surface(7,1,[1],[2],{threats:[2,4]});
 const push={translation:true,from:[1,0],to:[2,0]};
 assert.equal(transition(g,g.base,4,[push]),undefined);
 const b=surface(7,1,[0],[1],{threats:[4,5]});
 const n=transition(b,b.base,4,[push]);
 assert(wins(b,n));assert.deepEqual(n.threats,[]);
});
test('distribute over regions while preserving alternatives at distinct positions',()=>{
 const spread=spreadBranches(s=>s.x);
 const q=(region,x,rank)=>({s:{region,x},rank});
 const picks=spread([q(1,5,0),q(1,5,1),q(1,3,2),q(2,5,4)],3,s=>s.region);
 assert.deepEqual(picks.map(t=>t.rank),[0,4,2]);
});
test('motion ablations are independent from earlier propagation and from each other',()=>{
 const base=configuration('factoredrelative');
 for(const [name,key]of Object.entries({regional:'noRegional',coincident:'noConjunction',
   landing:'noLanding',vacated:'noVacated',relay:'noBridgeRelay'}))
   assert.deepEqual(configuration('factoredrelativewithout'+name),{...base,[key]:true});
});
