// A finite field investigation. The plan sees possible causes, not the
// realized cause. A test may return any member of a set. An intervention
// can work for several causes and a cause can admit several interventions.
// The adjudicator below is independent of the planner.
import assert from 'node:assert/strict';
import {inquiry} from '../../src/gsa/factors/decision-tree.mjs';
import {indices,distinct} from '../../src/gsa/factors/collections.mjs';
import {stream} from './transfer-networks.mjs';
import {read,save,evidence,digest} from './harness.mjs';

export function scenario(seed,settings){
  const draw=stream(seed);
  const count=4+draw(5),places=3+draw(5),states=indices(count),sites=indices(places);
  const coordinates=[0,...sites.map(()=>draw(7))],fixed=sites.map(()=>1+draw(3));
  const answers=3+draw(3);
  const prices=indices(answers).map(()=>1+draw(3));
  const alternatives=states.map(()=>distinct([draw(answers),draw(answers)]));
  const allow=alternatives.map((a,i)=>settings.shared?a:[i]);
  const tests=sites.map(()=>{
    const choices=2+draw(3);
    return states.map(()=>{
      const x=draw(choices),u=draw(10),z=draw(choices);
      return settings.ambiguous&&u<3?distinct([x,z]):[x];
    });
  });
  const fee=(i,j)=>Math.abs(coordinates[i+1]-coordinates[j+1]);
  const travel=(i,j)=>fixed[j]+(settings.trips?fee(i,j):0);
  const commit=(i,a)=>(settings.shared?prices[a]:prices[alternatives[a][0]])+(settings.returning?fee(i,-1):0);
  const priceLimit=4+draw(12);
  return {tests,allow,travel,commit,priceLimit};
}

// Independent bottom-up enumeration, including every nonempty subset of
// hidden causes at every reachable observation site. A myopic comparator
// ranks questions by worst-case exclusions per unit of immediate expense.
function exhaustive({tests,allow,travel,commit}){
  const size=2**allow.length,positions=indices(tests.length+1).map(i=>i-1);
  const answers=distinct(allow.flat());
  const masks=tests.map(rows=>distinct(rows.flat()).map(x=>
    rows.reduce((z,a,i)=>z+(a.includes(x)?2**i:0),0)));
  const cost=[],short=[];
  for(let set=1;set<size;set++){
    const valid=indices(allow.length).filter(i=>set&(1<<i));
    cost[set]=[];short[set]=[];
    const compatible=answers.filter(a=>valid.every(j=>allow[j].includes(a)));
    const options=masks.flatMap((replies,j)=>{
      const reduced=replies.map(m=>m&set).filter(Boolean);
      if(reduced.includes(set))return [];
      const gain=valid.length-Math.max(...reduced.map(m=>valid.filter(i=>m&(1<<i)).length));
      return [{j,gain,rest:Math.max(...reduced.map(b=>cost[b][j+1])),
        other:Math.max(...reduced.map(b=>short[b][j+1]))}];
    });
    for(const [k,site]of positions.entries()){
      const close=Math.min(...compatible.map(a=>commit(site,a)));
      let exact=close,greedy=close,highest=0;
      for(const o of options){
        const paid=travel(site,o.j);
        exact=Math.min(exact,paid+o.rest);
        if(!compatible.length&&o.gain/paid>highest){
          highest=o.gain/paid;greedy=paid+o.other;
        }
      }
      cost[set][k]=exact;short[set][k]=greedy;
    }
  }
  return {optimal:cost.at(-1)[0],greedy:short.at(-1)[0]};
}

// Re-execute the returned plan against each concrete cause, branching
// adversarially on uncertain measurements, without trusting a quoted cost.
function execute({allow,tests,travel,commit},tree){
  let ends=0;
  function paths(i,node,at){
    if(node.test==null){
      assert(allow[i].includes(node.action));ends++;
      return commit(at,node.action);
    }
    const j=node.test;
    return travel(at,j)+Math.max(...tests[j][i].map(a=>{
      const next=node.replies.find(t=>t.answer===a);
      assert(next.keep.includes(i));
      return paths(i,next.policy,j);
    }));
  }
  const worst=Math.max(...allow.map((a,i)=>paths(i,tree,-1)));
  return {worst,ends};
}
export function investigations(n=120,base=820381){
  const groups=[];
  for(const [trips,returning] of [[false,false],[true,false],[true,true]])
  for(const ambiguous of [false,true])for(const shared of [false,true]){
    const settings={shared,ambiguous,trips,returning};
    const stats={settings,n,possible:0,within:0,short:0,saved:0,lost:0,admissible:0,success:0,
      low:0,net:0,necessary:0,branches:0,work:0,cases:0,unavailable:0};
    const receipts=[];
    for(let i=base;i<base+n;i++){
      const domain=scenario(i,settings),{allow,priceLimit}=domain;
      const t=inquiry(domain);
      assert(!t.incomplete);
      const {optimal,greedy}=exhaustive(domain);
      assert.equal(t.policy?.price??Infinity,optimal);
      stats.work+=t.work;stats.cases+=allow.length;
      if(!t.policy){stats.unavailable++;continue}
      const {worst,ends}=execute(domain,t.policy);
      assert.equal(worst,optimal);
      stats.branches+=ends;stats.possible++;
      if(t.policy.test!=null)stats.necessary++;
      stats.within+=Number(optimal<=priceLimit);
      stats.short+=Number(greedy<=priceLimit);
      stats.saved+=Number(optimal<=priceLimit&&greedy>priceLimit);
      stats.lost+=Number(optimal>priceLimit&&greedy<=priceLimit);
      assert(estimatedSafe(t,priceLimit,optimal));
      if(Number.isFinite(greedy)){
        stats.admissible++;stats.low+=optimal;stats.net+=greedy-optimal;
      }
      // A second pass requires identifying the latent state even when
      // several states admit the same response. Keep physical commitments
      // and their prices identical, by indexing them with their state.
      if(shared){
        const names=[];
        const strict=allow.map((xs,j)=>xs.map(v=>names.push([j,v])-1));
        const full=inquiry({...domain,allow:strict,commit:(site,a)=>domain.commit(site,names[a][1])});
        assert(!full.incomplete);
        if(full.within)stats.success++;
        assert(!full.within||t.within);
      }
      receipts.push([i,optimal,greedy,digest(t.policy)]);
    }
    groups.push({...stats,proof:digest(receipts)});
  }
  return {base,n,groups};
}
function estimatedSafe(answer,budget,value){
  return answer.possible===Number.isFinite(value)&&answer.within===(value<=budget);
}
if(import.meta.main){
  const mode=process.argv[2]??'--check',name=evidence+'U211v-investigations.json';
  const output=investigations();
  if(mode==='--write')save(name,output);
  else{assert.equal(mode,'--check');assert.deepEqual(output,read(name))}
  for(const t of output.groups)
    console.log(t.possible,t.short,t.within,t.saved,t.lost,t.branches,t.success);
}
